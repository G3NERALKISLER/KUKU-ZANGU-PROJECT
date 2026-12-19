from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register("breeds", views.BreedViewSet, basename="breed")
router.register("flocks", views.FlockViewSet, basename="flock")
router.register("egg-collections", views.EggCollectionViewSet, basename="egg-collection")
router.register("mortalities", views.MortalityViewSet, basename="mortality")
router.register("sales", views.ChickenSaleViewSet, basename="sale")
router.register("expenses", views.ExpenseViewSet, basename="expense")
urlpatterns = [
    path("", include(router.urls)),
]