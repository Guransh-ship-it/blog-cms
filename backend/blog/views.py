from rest_framework import viewsets, permissions, mixins
from rest_framework.filters import SearchFilter, OrderingFilter
from django.db.models import Count
from django_filters.rest_framework import DjangoFilterBackend

from .models import Post, Comment, Category, Tag
from .serializers import (
    PostListSerializer,
    PostDetailSerializer,
    PostCreateUpdateSerializer,
    CommentSerializer,
    CategorySerializer,
    TagSerializer,
)
from .permissions import IsOwnerOrReadOnly
from .filters import PostFilter


class PostViewSet(viewsets.ModelViewSet):
    lookup_field = 'slug'
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = PostFilter
    search_fields = ['title', 'body']
    ordering_fields = ['created_at', 'updated_at', 'title']
    ordering = ['-created_at']

    def get_permissions(self):
        if self.action in ('create',):
            return [permissions.IsAuthenticated()]
        if self.action in ('update', 'partial_update', 'destroy'):
            return [permissions.IsAuthenticated(), IsOwnerOrReadOnly()]
        return [permissions.AllowAny()]

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return PostDetailSerializer
        if self.action in ('create', 'update', 'partial_update'):
            return PostCreateUpdateSerializer
        return PostListSerializer

    def get_queryset(self):
        qs = Post.objects.select_related('author', 'category').prefetch_related('tags')
        qs = qs.annotate(comment_count=Count('comments'))
        if self.request.user.is_authenticated:
            return qs.filter(
                models_Q_published_or_own(self.request.user)
            )
        return qs.filter(status='published')

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


def models_Q_published_or_own(user):
    from django.db.models import Q
    return Q(status='published') | Q(author=user)


class CommentViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = CommentSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.IsAuthenticated()]
        if self.action == 'destroy':
            return [permissions.IsAuthenticated(), IsOwnerOrReadOnly()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        return Comment.objects.filter(
            post_id=self.kwargs['post_pk'],
            parent=None,
        ).select_related('author').prefetch_related('replies__author')

    def perform_create(self, serializer):
        serializer.save(
            author=self.request.user,
            post_id=self.kwargs['post_pk'],
        )


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.annotate(post_count=Count('posts')).all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]


class TagViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Tag.objects.all()
    serializer_class = TagSerializer
    permission_classes = [permissions.AllowAny]
