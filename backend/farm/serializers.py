import copy
from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from .models import (
    BirdAddition, Breed, ChickenSale, EggCollection, Expense, Flock, Mortality,
    FarmSettings, EggSale,
)

class BreedSerializer(serializers.ModelSerializer):
    class Meta:
        model = Breed
        fields = ["id", "name"]



class FlockSerializer(serializers.ModelSerializer):
    breed_name = serializers.CharField(source="breed.name", read_only=True)

    # calculated by the model, read-only
    current_birds = serializers.IntegerField(read_only=True)
    total_added = serializers.IntegerField(read_only=True)
    total_dead = serializers.IntegerField(read_only=True)
    total_sold = serializers.IntegerField(read_only=True)
    total_eggs = serializers.IntegerField(read_only=True)
    eggs_sold = serializers.IntegerField(read_only=True)
    eggs_in_stock = serializers.IntegerField(read_only=True)
    egg_sales_income = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    egg_income = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    sales_income = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    total_expenses = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    profit = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)

    class Meta:
        model = Flock
        fields = [
            "id", "name", "breed", "breed_name", "bird_type",
            "initial_count", "start_date", "is_active",
            "current_birds", "total_added", "total_dead", "total_sold",
            "total_eggs", "eggs_sold", "eggs_in_stock", "egg_sales_income", "egg_income", "sales_income", "total_expenses", "profit",
        ]

class FlockRecordSerializer(serializers.ModelSerializer):
    """Base for anything that belongs to a flock."""

    def validate_flock(self, flock):
        if flock.owner_id != self.context["request"].user.id:
            raise serializers.ValidationError("Flock not found.")
        if self.instance and flock.pk != self.instance.flock_id:
            raise serializers.ValidationError("A record can't be moved to another flock.")
        return flock

    def validate(self, attrs):
        # build the record in memory and run the model's own rules
        candidate = copy.copy(self.instance) if self.instance else self.Meta.model()
        for key, value in attrs.items():
            setattr(candidate, key, value)
        try:
            candidate.clean()
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.messages)
        return attrs


class EggCollectionSerializer(FlockRecordSerializer):
    class Meta:
        model = EggCollection
        fields = "__all__"


class MortalitySerializer(FlockRecordSerializer):
    class Meta:
        model = Mortality
        fields = "__all__"


class ChickenSaleSerializer(FlockRecordSerializer):
    class Meta:
        model = ChickenSale
        fields = "__all__"


class ExpenseSerializer(FlockRecordSerializer):
    class Meta:
        model = Expense
        fields = "__all__"

class BirdAdditionSerializer(FlockRecordSerializer):
    class Meta:
        model = BirdAddition
        fields = "__all__"

    def validate(self, attrs):
        attrs = super().validate(attrs)
        if self.instance:
            # lowering an addition must not push the flock below zero birds
            new_quantity = attrs.get("quantity", self.instance.quantity)
            remaining = self.instance.flock.current_birds - self.instance.quantity + new_quantity
            if remaining < 0:
                raise serializers.ValidationError(
                    "That would leave the flock with fewer than zero birds."
                )
        return attrs

class FarmSettingsSerializer(serializers.ModelSerializer):
    # stored per egg; the tray price (30 eggs) is just for display
    egg_price_per_tray = serializers.SerializerMethodField()

    class Meta:
        model = FarmSettings
        fields = ["egg_price", "egg_price_per_tray"]

    def get_egg_price_per_tray(self, obj):
        return obj.egg_price * 30

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ["id", "username", "email", "password"]

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)

class EggSaleSerializer(FlockRecordSerializer):
    amount = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)

    class Meta:
        model = EggSale
        fields = "__all__"