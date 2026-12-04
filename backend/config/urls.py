"""Root URL configuration for the college fest backend."""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def api_root(_request):
    return JsonResponse(
        {
            "status": "online",
            "fest": settings.FEST_NAME,
            "frontend_url": settings.FRONTEND_URL,
            "endpoints": {
                "events": "/api/events/",
                "day_1": "/api/events/day/1/",
                "day_2": "/api/events/day/2/",
                "registrations": "/api/registrations/",
                "ticket_detail": "/api/tickets/<ticket_id>/",
                "ticket_pdf": "/api/tickets/<ticket_id>/pdf/",
            },
        }
    )


urlpatterns = [
    path("", api_root, name="api-root"),
    path("admin/", admin.site.urls),
    path("api/", include("fest.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
