"""Guard the supplied travel inventory and its public static-page fallback."""
import json
from pathlib import Path
import unittest

from jinja2 import Environment, FileSystemLoader, select_autoescape
from bs4 import BeautifulSoup
from travel_stats import build_exploration_stats

ROOT = Path(__file__).resolve().parent


class TravelTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.travel = json.loads((ROOT / 'data/travel.json').read_text())
        cls.countries = cls.travel['countries']
        cls.cities = [city for country in cls.countries for city in country['cities']]

    def test_coordinates_and_country_focus(self):
        for place in self.countries + self.cities + [self.travel['easterEgg']]:
            with self.subTest(place=place['name']):
                self.assertTrue(-90 <= place['lat'] <= 90)
                self.assertTrue(-180 <= place['lon'] <= 180)
        for country in self.countries:
            self.assertTrue(0.065 < country['altitude'] < 0.68)

    def test_every_place_readable_without_javascript(self):
        env = Environment(loader=FileSystemLoader(ROOT / 'templates'),
                          autoescape=select_autoescape(['html']))
        env.globals['asset_versions'] = {'travel/globe.js': 'test', 'travel/globe.css': 'test'}
        # Use the same fieldset macro as the home page.
        template = env.from_string('{% from "components/fieldset.html" import fieldset %}'
                                   '{% include "components/travel.html" %}')
        soup = BeautifulSoup(template.render(travel=self.travel,
            exploration=build_exploration_stats(self.countries)), 'html.parser')
        listed = soup.select('.travel-place-list li')
        self.assertEqual(len(listed), len(self.cities))
        for city in self.cities:
            self.assertTrue(any(item.get_text().startswith(city['name']) for item in listed))
        self.assertEqual(json.loads(soup.select_one('#travel-data').string), self.travel)
        self.assertEqual(len(soup.select('[data-country]')), len(self.countries))

    def test_exploration_counts_countries_and_only_visited_continents(self):
        stats = build_exploration_stats(self.countries)
        self.assertEqual(stats, [
            {'name': 'World', 'visited': 1, 'total': 195, 'percent': 0.5},
            {'name': 'Europe', 'visited': 1, 'total': 44, 'percent': 2.3},
        ])
        self.assertEqual(build_exploration_stats(self.countries + self.countries), stats)
        self.assertEqual(build_exploration_stats([]), [
            {'name': 'World', 'visited': 0, 'total': 195, 'percent': 0.0},
        ])
        unvisited = {'id': 'xx', 'name': 'Unvisited', 'continent': 'Africa', 'cities': []}
        self.assertEqual(build_exploration_stats(self.countries + [unvisited]), stats)


if __name__ == '__main__':
    unittest.main()
