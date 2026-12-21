from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views

router = DefaultRouter()
router.register("breeds", views.BreedViewSet, basename="breed")
router.register("flocks", views.FlockViewSet, basename="flock")
router.register("egg-collections", views.EggCollectionViewSet, basename="egg-collection")
router.register("mortalities", views.MortalityViewSet, basename="mortality")
router.register("sales", views.ChickenSaleViewSet, basename="sale")
router.register("expenses", views.ExpenseViewSet, basename="expense")
router.register("additions", views.BirdAdditionViewSet, basename="addition")
router.register("egg-sales", views.EggSaleViewSet, basename="egg-sale")
urlpatterns = [
    path("dashboard/", views.DashboardView.as_view()),
    path("settings/", views.FarmSettingsView.as_view()),
    path("", include(router.urls)),
    path("auth/register/", views.RegisterView.as_view()),
path("auth/login/", TokenObtainPairView.as_view()),
path("auth/refresh/", TokenRefreshView.as_view()),
]