from django.contrib import admin

from .models import (
    BirdAddition, Breed, ChickenSale, EggCollection, EggSale,
    Expense, FarmSettings, Flock, Mortality,
)

admin.site.register(
    [Breed, FarmSettings, BirdAddition, EggCollection, Mortality, ChickenSale, Expense, EggSale]
)


@admin.register(Flock)
class FlockAdmin(admin.ModelAdmin):
    list_display = (
        "name", "breed", "bird_type", "initial_count",
        "current_birds", "total_eggs", "profit", "is_active",
    )