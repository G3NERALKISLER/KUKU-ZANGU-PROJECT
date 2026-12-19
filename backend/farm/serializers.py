import copy
from rest_framework import serializers

from .models import Breed
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from .models import (
    Breed, ChickenSale, EggCollection, Expense, Flock, Mortality,
)
class BreedSerializer(serializers.ModelSerializer):
    class Meta:
        model = Breed
        fields = ["id", "name"]

from .models import Breed, Flock


class FlockSerializer(serializers.ModelSerializer):
    breed_name = serializers.CharField(source="breed.name", read_only=True)

    # calculated by the model, read-only
    current_birds = serializers.IntegerField(read_only=True)
    total_added = serializers.IntegerField(read_only=True)
    total_dead = serializers.IntegerField(read_only=True)
    total_sold = serializers.IntegerField(read_only=True)
    total_eggs = serializers.IntegerField(read_only=True)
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
            "total_eggs", "egg_income", "sales_income", "total_expenses", "profit",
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