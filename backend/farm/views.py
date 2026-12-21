from django.contrib.auth.models import User
from decimal import Decimal
from rest_framework import mixins, viewsets, serializers, generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Breed, ChickenSale, EggCollection, Expense, Flock, Mortality, BirdAddition, FarmSettings, EggSale
from .serializers import (
    BirdAdditionSerializer, BreedSerializer, ChickenSaleSerializer, EggCollectionSerializer, EggSaleSerializer, RegisterSerializer,
    ExpenseSerializer, FlockSerializer, MortalitySerializer, BirdAdditionSerializer, FarmSettingsSerializer
)


class BreedViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    queryset = Breed.objects.all()
    serializer_class = BreedSerializer



class FlockViewSet(viewsets.ModelViewSet):
    serializer_class = FlockSerializer

    def get_queryset(self):
        return Flock.objects.filter(owner=self.request.user).select_related("breed")

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

class FlockRecordViewSet(viewsets.ModelViewSet):
    """Base: only the farmer's own records, filterable with ?flock=<id>."""
    model = None

    def get_queryset(self):
        qs = self.model.objects.filter(flock__owner=self.request.user)
        flock_id = self.request.query_params.get("flock")
        if flock_id:
            qs = qs.filter(flock_id=flock_id)
        return qs


class EggCollectionViewSet(FlockRecordViewSet):
    model = EggCollection
    serializer_class = EggCollectionSerializer
    def perform_destroy(self, instance):
        if instance.flock.eggs_in_stock - instance.quantity < 0:
            raise serializers.ValidationError(
                "Can't delete this: more eggs have been sold than would remain."
            )
        instance.delete()


class MortalityViewSet(FlockRecordViewSet):
    model = Mortality
    serializer_class = MortalitySerializer


class ChickenSaleViewSet(FlockRecordViewSet):
    model = ChickenSale
    serializer_class = ChickenSaleSerializer


class ExpenseViewSet(FlockRecordViewSet):
    model = Expense
    serializer_class = ExpenseSerializer

class BirdAdditionViewSet(FlockRecordViewSet):
    model = BirdAddition
    serializer_class = BirdAdditionSerializer

    def perform_destroy(self, instance):
        # deleting an addition must not push the flock below zero birds
        if instance.flock.current_birds - instance.quantity < 0:
            raise serializers.ValidationError(
                "Can't delete this: the flock would have fewer than zero birds."
            )
        instance.delete()
class FarmSettingsView(generics.RetrieveUpdateAPIView):
    serializer_class = FarmSettingsSerializer

    def get_object(self):
        # creates the farmer's settings the first time they're needed
        settings, _ = FarmSettings.objects.get_or_create(owner=self.request.user)
        return settings
class DashboardView(APIView):
    """Whole-farm totals plus a summary for each flock."""

    INT_KEYS = ["current_birds", "total_eggs", "eggs_in_stock"]
    MONEY_KEYS = [ "egg_sales_income", "sales_income", "total_expenses", "profit"]
    def get(self, request):
        flocks = Flock.objects.filter(owner=request.user).select_related("breed")
        rows = FlockSerializer(flocks, many=True, context={"request": request}).data

        totals = {key: sum(row[key] for row in rows) for key in self.INT_KEYS}
        totals.update({
            key: str(sum((Decimal(row[key]) for row in rows), Decimal("0")))
            for key in self.MONEY_KEYS
        })
        totals["flock_count"] = len(rows)
        return Response({"totals": totals, "flocks": rows})

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

class EggSaleViewSet(FlockRecordViewSet):
    model = EggSale
    serializer_class = EggSaleSerializer