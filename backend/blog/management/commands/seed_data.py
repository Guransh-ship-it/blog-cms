from django.core.management.base import BaseCommand
from blog.models import Category, Tag


class Command(BaseCommand):
    help = 'Seed the database with sample categories and tags'

    def handle(self, *args, **options):
        categories = [
            ('Technology', 'Articles about technology, programming, and software development'),
            ('Science', 'Scientific discoveries and research articles'),
            ('Travel', 'Travel guides, tips, and destination reviews'),
            ('Lifestyle', 'Health, wellness, productivity, and daily life'),
            ('Business', 'Business strategy, entrepreneurship, and finance'),
            ('Design', 'UI/UX design, graphic design, and creative processes'),
        ]
        for name, desc in categories:
            Category.objects.get_or_create(name=name, defaults={'description': desc})
        self.stdout.write(self.style.SUCCESS(f'Created {len(categories)} categories'))

        tags = [
            'Python', 'JavaScript', 'React', 'Django', 'Machine Learning',
            'DevOps', 'Tutorial', 'Opinion', 'Review', 'Guide',
            'Beginner', 'Advanced', 'Open Source', 'Cloud', 'API',
        ]
        for name in tags:
            Tag.objects.get_or_create(name=name)
        self.stdout.write(self.style.SUCCESS(f'Created {len(tags)} tags'))
