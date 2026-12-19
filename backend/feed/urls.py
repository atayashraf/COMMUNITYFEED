"""
URL configuration for the feed API.
"""
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import auth_views, views

router = DefaultRouter()
router.register(r'posts', views.PostViewSet, basename='post')

urlpatterns = [
    path('', views.api_root, name='api-root'),
    path('', include(router.urls)),
    path('auth/register/', auth_views.RegisterView.as_view(), name='auth-register'),
    path('auth/login/', auth_views.LoginView.as_view(), name='auth-login'),
    path('auth/logout/', auth_views.LogoutView.as_view(), name='auth-logout'),
    path('auth/me/', auth_views.MeView.as_view(), name='auth-me'),
    path('comments/<int:pk>/like/', views.CommentLikeView.as_view(), name='comment-like'),
    path('comments/<int:pk>/', views.CommentDeleteView.as_view(), name='comment-delete'),
    path('leaderboard/', views.LeaderboardView.as_view(), name='leaderboard'),
    path('users/<int:pk>/karma/', views.UserKarmaView.as_view(), name='user-karma'),
]
