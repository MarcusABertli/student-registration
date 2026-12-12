"""Bulk-upload site images/video into SiteMediaAsset.

Usage:
    python manage.py seed_site_assets --frames-dir frontend/public/hero-frames \
        --photos-dir frontend/public/heroes --video-dir frontend/public/video
"""
from pathlib import Path

from django.core.files import File
from django.core.management.base import BaseCommand

from fest.models import SiteMediaAsset


class Command(BaseCommand):
    help = "Upload hero frames, hero photos and hero video into SiteMediaAsset"

    def add_arguments(self, parser):
        parser.add_argument("--frames-dir")
        parser.add_argument("--photos-dir")
        parser.add_argument("--video-dir")
        parser.add_argument("--site-assets-dir", help="Flat folder from vibranza-site-assets.zip (media/site_assets)")

    def _upsert(self, key, kind, order, path):
        asset, _ = SiteMediaAsset.objects.get_or_create(key=key)
        asset.kind = kind
        asset.order = order
        asset.is_active = True
        with open(path, "rb") as fh:
            asset.file.save(Path(path).name, File(fh), save=False)
        asset.save()
        self.stdout.write(f"{key} <- {path}")

    def handle(self, *args, **opts):
        count = 0
        if opts["frames_dir"]:
            for i, path in enumerate(sorted(Path(opts["frames_dir"]).glob("frame_*.jpg")), 1):
                self._upsert(f"hero-frame-{i:02d}", SiteMediaAsset.KIND_HERO_FRAME, i, path)
                count += 1
        if opts["photos_dir"]:
            for i, path in enumerate(sorted(Path(opts["photos_dir"]).glob("*.webp")), 1):
                self._upsert(f"hero-photo-{i:02d}", SiteMediaAsset.KIND_HERO_PHOTO, i, path)
                count += 1
        if opts["video_dir"]:
            video = Path(opts["video_dir"]) / "vibranza-hero.mp4"
            poster = Path(opts["video_dir"]) / "vibranza-hero-poster.jpg"
            if video.exists():
                self._upsert("hero-video", SiteMediaAsset.KIND_VIDEO, 0, video)
                count += 1
            if poster.exists():
                self._upsert("hero-poster", SiteMediaAsset.KIND_OTHER, 0, poster)
                count += 1
        if opts["site_assets_dir"]:
            folder = Path(opts["site_assets_dir"])
            for i in range(1, 62):
                path = folder / f"frame_{i:04d}.jpg"
                if path.exists():
                    self._upsert(f"hero-frame-{i:02d}", SiteMediaAsset.KIND_HERO_FRAME, i, path)
                    count += 1
            for i in range(1, 25):
                path = folder / f"{i:02d}.webp"
                if path.exists():
                    self._upsert(f"hero-photo-{i:02d}", SiteMediaAsset.KIND_HERO_PHOTO, i, path)
                    count += 1
            for key, name, kind in [
                ("hero-video", "vibranza-hero.mp4", SiteMediaAsset.KIND_VIDEO),
                ("hero-poster", "vibranza-hero-poster.jpg", SiteMediaAsset.KIND_OTHER),
            ]:
                path = folder / name
                if path.exists():
                    self._upsert(key, kind, 0, path)
                    count += 1
        self.stdout.write(self.style.SUCCESS(f"Seeded {count} site assets"))
