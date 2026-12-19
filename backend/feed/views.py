"""
DRF Views for Community Feed API.

View Responsibilities:
- Handle HTTP requests/responses
- Call service layer for business logic
- Return appropriate status codes

Business logic is delegated to services.py. The current user is resolved by
feed.authentication.UsernameHeaderAuthentication and is available as
request.user on every request.
"""
from django.contrib.auth.models import User
from django.db.models import Count
from django.shortcuts import get_object_or_404
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from rest_framework.views import APIView

from . import services
from .models import Comment, Post
from .serializers import (
    CommentCreateSerializer,
    CommentSerializer,
    LeaderboardEntrySerializer,
    PostCreateSerializer,
    PostDetailSerializer,
    PostSerializer,
)


def _current_user(request):
    return request.user if request.user.is_authenticated else None


def _int_param(request, name, default, lo, hi):
    """Parse an integer query param, falling back to default and clamping."""
    try:
        value = int(request.query_params.get(name, default))
    except (TypeError, ValueError):
        value = default
    return min(max(value, lo), hi)


class PostViewSet(viewsets.ViewSet):
    """
    Endpoints:
    - GET  /api/posts/                - Feed
    - POST /api/posts/                - Create a post
    - GET  /api/posts/{id}/           - Post with comment tree
    - POST/DELETE /api/posts/{id}/like/ - Like / unlike
    - GET/POST /api/posts/{id}/comments/ - Comment tree / create comment
    """
    permission_classes = [IsAuthenticatedOrReadOnly]

    def list(self, request):
        # distinct=True on both counts: two COUNTs over two JOINs otherwise
        # multiply each other (3 likes x 4 comments => 12 of each).
        posts = services.get_feed_posts(_current_user(request)).annotate(
            _comment_count=Count('comments', distinct=True)
        )
        serializer = PostSerializer(posts, many=True, context={'request': request})
        return Response(serializer.data)

    def create(self, request):
        serializer = PostCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        post = services.create_post(
            author=request.user,
            content=serializer.validated_data['content'],
        )
        return Response(
            PostSerializer(post, context={'request': request}).data,
            status=status.HTTP_201_CREATED,
        )

    def retrieve(self, request, pk=None):
        post = get_object_or_404(
            services.get_feed_posts(_current_user(request)).annotate(
                _comment_count=Count('comments', distinct=True)
            ),
            pk=pk,
        )
        comment_tree = services.get_comments_for_post(post.id, _current_user(request))
        serializer = PostDetailSerializer(
            post, context={'request': request, 'comment_tree': comment_tree}
        )
        return Response(serializer.data)

    @action(detail=True, methods=['post', 'delete'])
    def like(self, request, pk=None):
        post = get_object_or_404(Post, pk=pk)

        if request.method == 'POST':
            try:
                services.like_post(request.user, post)
            except services.AlreadyLikedException as e:
                return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
            return Response({'status': 'liked'}, status=status.HTTP_201_CREATED)

        if services.unlike_post(request.user, post):
            return Response({'status': 'unliked'})
        return Response({'error': 'Like not found'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['get', 'post'])
    def comments(self, request, pk=None):
        post = get_object_or_404(Post, pk=pk)

        if request.method == 'GET':
            comment_tree = services.get_comments_for_post(post.id, _current_user(request))
            serializer = CommentSerializer(
                comment_tree, many=True, context={'request': request}
            )
            return Response(serializer.data)

        serializer = CommentCreateSerializer(
            data=request.data, context={'post_id': post.id}
        )
        serializer.is_valid(raise_exception=True)

        parent = None
        parent_id = serializer.validated_data.get('parent_id')
        if parent_id:
            parent = get_object_or_404(Comment, pk=parent_id, post=post)

        comment = services.create_comment(
            post=post,
            author=request.user,
            content=serializer.validated_data['content'],
            parent=parent,
        )
        return Response(
            CommentSerializer(comment, context={'request': request}).data,
            status=status.HTTP_201_CREATED,
        )


class CommentDeleteView(APIView):
    """DELETE /api/comments/{id}/ - Delete comment (author only)."""
    permission_classes = [IsAuthenticatedOrReadOnly]

    def delete(self, request, pk):
        comment = get_object_or_404(Comment, pk=pk)
        if comment.author_id != request.user.id:
            return Response(
                {'error': 'You can only delete your own comments'},
                status=status.HTTP_403_FORBIDDEN,
            )
        comment.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class CommentLikeView(APIView):
    """POST / DELETE /api/comments/{id}/like/ - Like / unlike a comment."""
    permission_classes = [IsAuthenticatedOrReadOnly]

    def post(self, request, pk):
        comment = get_object_or_404(Comment, pk=pk)
        try:
            services.like_comment(request.user, comment)
        except services.AlreadyLikedException as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        return Response({'status': 'liked'}, status=status.HTTP_201_CREATED)

    def delete(self, request, pk):
        comment = get_object_or_404(Comment, pk=pk)
        if services.unlike_comment(request.user, comment):
            return Response({'status': 'unliked'})
        return Response({'error': 'Like not found'}, status=status.HTTP_404_NOT_FOUND)


class LeaderboardView(APIView):
    """
    GET /api/leaderboard/?hours=24&limit=5

    Top users by karma earned in the last N hours (1-168), up to `limit` (1-100).
    """

    def get(self, request):
        hours = _int_param(request, 'hours', 24, 1, 168)
        limit = _int_param(request, 'limit', 5, 1, 100)

        leaderboard = services.get_leaderboard(hours=hours, limit=limit)
        for i, entry in enumerate(leaderboard):
            entry['rank'] = i + 1

        return Response(LeaderboardEntrySerializer(leaderboard, many=True).data)


class UserKarmaView(APIView):
    """GET /api/users/{id}/karma/ - A user's all-time karma."""

    def get(self, request, pk):
        user = get_object_or_404(User, pk=pk)
        return Response({
            'user_id': user.id,
            'username': user.username,
            'total_karma': services.get_user_total_karma(user),
        })


@api_view(['GET'])
def api_root(request):
    """API root - list available endpoints."""
    return Response({
        'posts': '/api/posts/',
        'post_detail': '/api/posts/{id}/',
        'post_like': '/api/posts/{id}/like/',
        'post_comments': '/api/posts/{id}/comments/',
        'comment_delete': '/api/comments/{id}/',
        'comment_like': '/api/comments/{id}/like/',
        'leaderboard': '/api/leaderboard/',
        'user_karma': '/api/users/{id}/karma/',
    })
