from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import SiteMediaAsset


class SiteMediaAssetListView(APIView):
    """Public map of site media uploaded via Django admin: {key: url}."""

    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        assets = SiteMediaAsset.objects.filter(is_active=True).exclude(file="")
        return Response(
            {
                asset.key: request.build_absolute_uri(asset.file.url)
                for asset in assets
            }
        )
