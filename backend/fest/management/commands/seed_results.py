from django.core.management.base import BaseCommand

from fest.models import Event, IndividualWinner, SiteConfiguration, TeamMatch, TeamStanding


class Command(BaseCommand):
    help = "Seed team-wise Day 1 and Day 2 Match Scoreboard, Standings, and Individual Winners."

    def handle(self, *args, **options):
        cfg = SiteConfiguration.get_solo()
        cfg.day1_leaderboard_published = True
        cfg.day2_leaderboard_published = True
        cfg.save(update_fields=["day1_leaderboard_published", "day2_leaderboard_published"])

        # Replace with clean team-wise standings (not college-wise)
        TeamStanding.objects.all().delete()
        TeamMatch.objects.all().delete()

        day1_teams = [
            {"team_name": "Shadow Strikers", "wins": 5, "points": 92, "matches_played": 6},
            {"team_name": "Apex Wolves", "wins": 4, "points": 84, "matches_played": 6},
            {"team_name": "Vortex FC", "wins": 4, "points": 78, "matches_played": 6},
            {"team_name": "Blaze United", "wins": 3, "points": 66, "matches_played": 6},
            {"team_name": "Neon Phantoms", "wins": 2, "points": 54, "matches_played": 6},
            {"team_name": "Titan Squad", "wins": 1, "points": 42, "matches_played": 6},
        ]

        day2_teams = [
            {"team_name": "Cyber Titans", "wins": 6, "points": 115, "matches_played": 7},
            {"team_name": "Inferno XI", "wins": 5, "points": 104, "matches_played": 7},
            {"team_name": "Phantom Squad", "wins": 4, "points": 96, "matches_played": 7},
            {"team_name": "Nova Knights", "wins": 3, "points": 79, "matches_played": 7},
            {"team_name": "Storm Breakers", "wins": 3, "points": 72, "matches_played": 7},
            {"team_name": "Velocity FC", "wins": 2, "points": 61, "matches_played": 7},
        ]

        for item in day1_teams:
            TeamStanding.objects.create(
                day=TeamStanding.DAY_ONE,
                team_name=item["team_name"],
                college_name="",
                wins=item["wins"],
                points=item["points"],
                matches_played=item["matches_played"],
                is_published=True,
            )

        for item in day2_teams:
            TeamStanding.objects.create(
                day=TeamStanding.DAY_TWO,
                team_name=item["team_name"],
                college_name="",
                wins=item["wins"],
                points=item["points"],
                matches_played=item["matches_played"],
                is_published=True,
            )

        # Head-to-head Team Match Scoreboard cards (matching UEFA sports card style)
        matches_seed = [
            (1, "Football 5s • Group A", "Match day 1", "Shadow Strikers", 3, "Apex Wolves", 1, TeamMatch.STATUS_LIVE, "32:29 · 2nd Half", 1),
            (1, "E-Games • Quarter Final", "Match day 1", "Vortex FC", 2, "Blaze United", 2, TeamMatch.STATUS_FINAL, "Full Time", 2),
            (1, "Football 5s • Group B", "Match day 1", "Neon Phantoms", 1, "Titan Squad", 0, TeamMatch.STATUS_FINAL, "Full Time", 3),
            (2, "Inferno 5s • Semi Final", "Match day 2", "Cyber Titans", 2, "Inferno XI", 0, TeamMatch.STATUS_LIVE, "18:45 · 1st Half", 1),
            (2, "E-Games • Finals", "Match day 2", "Phantom Squad", 4, "Nova Knights", 2, TeamMatch.STATUS_FINAL, "Full Time", 2),
            (2, "Inferno 5s • Group Stage", "Match day 2", "Storm Breakers", 0, "Velocity FC", 0, TeamMatch.STATUS_UPCOMING, "16 Jan · 15:30", 3),
        ]

        for day_num, comp, label, ta, sa, tb, sb, st, mtime, order in matches_seed:
            TeamMatch.objects.create(
                day=day_num,
                competition_name=comp,
                match_label=label,
                team_a_name=ta,
                team_a_score=sa,
                team_b_name=tb,
                team_b_score=sb,
                status=st,
                match_time=mtime,
                display_order=order,
                is_published=True,
            )

        winners_seed = [
            (1, "CRISPELLO — Spell Bee", [
                (1, "Ananya Nair", "Team Alpha"),
                (2, "Rohan Menon", "Team Orion"),
                (3, "Devika S.", "Team Zenith"),
            ]),
            (1, "BISQUEST", [
                (1, "Karthik Krishna", "Team Nova"),
                (2, "Meenakshi Raj", "Team Horizon"),
                (3, "Aditya Varma", "Team Apex"),
            ]),
            (1, "FREEZE IT!", [
                (1, "Neha Thomas", "Team Pulse"),
                (2, "Siddharth J.", "Team Spark"),
                (3, "Gouri Nandana", "Team Blaze"),
            ]),
            (2, "SPOT CHOREOGRAPHY", [
                (1, "Aarav Menon", "Team Vortex"),
                (2, "Diya Krishnan", "Team Ember"),
                (3, "Nithin Joseph", "Team Mirage"),
            ]),
            (2, "Mindscape", [
                (1, "Pranav S. Kumar", "Team Quantum"),
                (2, "Sneha George", "Team Matrix"),
                (3, "Akshay Pillai", "Team Vector"),
            ]),
            (2, "CINEMIX", [
                (1, "Harshitha V.", "Team Lumina"),
                (2, "Abhinav Nair", "Team Prism"),
                (3, "Fathima Z.", "Team Aurora"),
            ]),
        ]

        for day_num, ev_name, podium in winners_seed:
            ev = Event.objects.filter(event_name__iexact=ev_name, day=day_num).first()
            if not ev:
                ev = Event.objects.filter(day=day_num).first()
            if not ev:
                continue
            for pos, name, team_label in podium:
                IndividualWinner.objects.update_or_create(
                    event=ev,
                    position=pos,
                    defaults={
                        "day": day_num,
                        "participant_name": name,
                        "institution_name": team_label,
                        "is_published": True,
                    },
                )

        self.stdout.write(
            self.style.SUCCESS("Seeded team-wise matches, standings, and winners for Day 1 & Day 2.")
        )
