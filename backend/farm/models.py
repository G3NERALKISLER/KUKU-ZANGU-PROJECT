from decimal import Decimal

from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.db import models
from django.db.models import DecimalField, ExpressionWrapper, F, Sum


def _sum(qs, field):
    return qs.aggregate(s=Sum(field))["s"] or 0


class FarmSettings(models.Model):
    """One per farmer. Holds the editable market egg price (stored per egg)."""
    owner = models.OneToOneField(User, on_delete=models.CASCADE, related_name="farmsettings")
    egg_price = models.DecimalField(max_digits=8, decimal_places=2, default=Decimal("0"))

    def __str__(self):
        return f"Settings for {self.owner}"


class Breed(models.Model):
    """Kienyeji, Improved Kienyeji and Grade are seeded; the farmer can add more."""
    name = models.CharField(max_length=100, unique=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Flock(models.Model):
    TYPE_CHOICES = [("EGG", "Egg chickens"), ("MEAT", "Meat chickens")]

    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name="flocks")
    name = models.CharField(max_length=100)  # e.g. "Kienyeji layers - Jan batch"
    breed = models.ForeignKey(Breed, on_delete=models.PROTECT)
    bird_type = models.CharField(max_length=4, choices=TYPE_CHOICES)  # independent of breed
    initial_count = models.PositiveIntegerField()
    start_date = models.DateField()
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["-start_date"]

    def __str__(self):
        return f"{self.name} ({self.breed}, {self.get_bird_type_display()})"

    # ---- bird count (always calculated, never typed in by hand) ----
    @property
    def total_added(self):
        return _sum(self.additions.all(), "quantity")

    @property
    def total_dead(self):
        return _sum(self.mortalities.all(), "count")

    @property
    def total_sold(self):
        return _sum(self.sales.all(), "quantity")

    @property
    def current_birds(self):
        return self.initial_count + self.total_added - self.total_dead - self.total_sold

    # ---- eggs ----
    @property
    def total_eggs(self):
        return _sum(self.egg_collections.all(), "quantity")

    @property
    def egg_price(self):
        settings = FarmSettings.objects.filter(owner=self.owner).first()
        return settings.egg_price if settings else Decimal("0")

    # ---- money ----
    @property
    def sales_income(self):
        line_total = ExpressionWrapper(
            F("quantity") * F("price_per_bird"),
            output_field=DecimalField(max_digits=14, decimal_places=2),
        )
        return _sum(self.sales.all(), line_total)

    @property
    def total_expenses(self):
        # recorded expenses (feed, vaccination, other) + what was paid for added birds
        return _sum(self.expenses.all(), "amount") + _sum(self.additions.all(), "cost")

    @property
    def profit(self):
        return self.egg_sales_income + self.sales_income - self.total_expenses
    @property
    def eggs_sold(self):
        return _sum(self.egg_sales.all(), "quantity")

    @property
    def eggs_in_stock(self):
        return self.total_eggs - self.eggs_sold

    @property
    def egg_sales_income(self):
        return sum((s.amount for s in self.egg_sales.all()), Decimal("0"))


class BirdAddition(models.Model):
    """Extra birds bought for an existing flock."""
    flock = models.ForeignKey(Flock, on_delete=models.CASCADE, related_name="additions")
    date = models.DateField()
    quantity = models.PositiveIntegerField()
    cost = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0"))

    def __str__(self):
        return f"+{self.quantity} to {self.flock} on {self.date}"


class EggCollection(models.Model):
    """One record per flock per day (edit the day's record to correct it)."""
    flock = models.ForeignKey(Flock, on_delete=models.CASCADE, related_name="egg_collections")
    date = models.DateField()
    quantity = models.PositiveIntegerField()

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["flock", "date"], name="one_egg_record_per_flock_per_day")
        ]
        ordering = ["-date"]

    def clean(self):
        if not self.flock_id:
            return
        if self.flock.bird_type != "EGG":
            raise ValidationError("Eggs can only be recorded for Egg flocks.")
        if self.pk and self.quantity is not None:
            old = type(self).objects.get(pk=self.pk)
            if self.flock.eggs_in_stock - old.quantity + self.quantity < 0:
                raise ValidationError(
                    "That would leave fewer eggs in stock than have already been sold."
                )

    def __str__(self):
        return f"{self.quantity} eggs from {self.flock} on {self.date}"


class EggSale(models.Model):
    EGGS_PER_TRAY = 30

    flock = models.ForeignKey(Flock, on_delete=models.CASCADE, related_name="egg_sales")
    date = models.DateField()
    quantity = models.PositiveIntegerField()  # single eggs sold
    price_per_tray = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        ordering = ["-date"]

    @property
    def amount(self):
        value = Decimal(self.quantity) * self.price_per_tray / self.EGGS_PER_TRAY
        return value.quantize(Decimal("0.01"))

    def clean(self):
        if not self.flock_id or self.quantity is None:
            return
        if self.flock.bird_type != "EGG":
            raise ValidationError("Egg sales can only be recorded for Egg flocks.")
        available = self.flock.eggs_in_stock
        if self.pk:  # editing: give back this record's old amount first
            available += type(self).objects.get(pk=self.pk).quantity
        if self.quantity > available:
            raise ValidationError(f"Only {available} eggs in stock for this flock.")

    def __str__(self):
        return f"{self.quantity} eggs sold from {self.flock} on {self.date}"


class _ReducesBirds(models.Model):
    """Shared check: a record can't take the flock below zero birds."""
    amount_field = "quantity"

    class Meta:
        abstract = True

    def clean(self):
        if not self.flock_id:
            return
        available = self.flock.current_birds
        if self.pk:  # editing: give back this record's old amount first
            old = type(self).objects.get(pk=self.pk)
            available += getattr(old, self.amount_field)
        if getattr(self, self.amount_field) > available:
            raise ValidationError(f"Only {available} birds available in this flock.")


class Mortality(_ReducesBirds):
    amount_field = "count"
    flock = models.ForeignKey(Flock, on_delete=models.CASCADE, related_name="mortalities")
    date = models.DateField()
    count = models.PositiveIntegerField()
    note = models.CharField(max_length=200, blank=True)  # optional cause

    class Meta:
        verbose_name_plural = "mortalities"
        ordering = ["-date"]

    def __str__(self):
        return f"{self.count} died in {self.flock} on {self.date}"


class ChickenSale(_ReducesBirds):
    amount_field = "quantity"
    flock = models.ForeignKey(Flock, on_delete=models.CASCADE, related_name="sales")
    date = models.DateField()
    quantity = models.PositiveIntegerField()
    price_per_bird = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        ordering = ["-date"]

    def __str__(self):
        return f"{self.quantity} sold from {self.flock} on {self.date}"


class Expense(models.Model):
    CATEGORY_CHOICES = [("FEED", "Feed"), ("VACCINE", "Vaccination"), ("OTHER", "Other")]

    flock = models.ForeignKey(Flock, on_delete=models.CASCADE, related_name="expenses")
    date = models.DateField()
    category = models.CharField(max_length=10, choices=CATEGORY_CHOICES)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    note = models.CharField(max_length=200, blank=True)

    class Meta:
        ordering = ["-date"]

    def __str__(self):
        return f"{self.get_category_display()} {self.amount} for {self.flock}"