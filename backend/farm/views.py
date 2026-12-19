from rest_framework import mixins, viewsets

from .models import Breed, ChickenSale, EggCollection, Expense, Flock, Mortality
from .serializers import (
    BreedSerializer, ChickenSaleSerializer, EggCollectionSerializer,
    ExpenseSerializer, FlockSerializer, MortalitySerializer,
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


class MortalityViewSet(FlockRecordViewSet):
    model = Mortality
    serializer_class = MortalitySerializer


class ChickenSaleViewSet(FlockRecordViewSet):
    model = ChickenSale
    serializer_class = ChickenSaleSerializer


class ExpenseViewSet(FlockRecordViewSet):
    model = Expense
    serializer_class = ExpenseSerializer