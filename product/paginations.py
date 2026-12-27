from rest_framework.pagination import PageNumberPagination


class DefaultPagiantion(PageNumberPagination):
    page_size= 10