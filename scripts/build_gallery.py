#!/usr/bin/env python3
"""Build a dependency-free Pages gallery and machine-readable catalog from README files."""
import html
import json
import re
import shutil
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FIELDS = ('Author', 'Input', 'Output', 'ImageGen role', 'Structure', 'License')


def plain(value):
    value = re.sub(r'\[([^]]+)\]\([^)]+\)', r'\1', value)
    return html.unescape(re.sub(r'<[^>]+>', '', value).replace('`', '').strip())


def entries(filename):
    text = (ROOT / filename).read_text()
    headings = list(re.finditer(r'^### \[([^]]+)\]\(([^)]+)\)', text, re.M))
    result = {}
    for i, heading in enumerate(headings):
        block = text[heading.end():headings[i+1].start() if i+1 < len(headings) else len(text)]
        preview = re.search(r'assets/showcase-previews/([^/" ]+)\.webp', block)
        if heading[1] == 'Skill Name':
            continue
        slug = preview[1] if preview else heading[2].rstrip('/').split('/')[-1]
        categories = re.findall(r'^## (.+)$', text[:heading.start()], re.M)
        intro = block.strip().split('\n\n')[0]
        fields = {}
        for field in FIELDS:
            match = re.search(r'^- \*\*' + re.escape(field) + r':\*\* (.+)$', block, re.M)
            fields[field] = plain(match[1]) if match else ''
        variants = re.findall(r'assets/showcase-previews/([^/" ]+)\.webp', block)
        variants = list(dict.fromkeys(variants))
        images = [str(p.relative_to(ROOT)) for variant in variants for p in sorted((ROOT / 'examples' / variant).glob('*.png'))]
        result[slug] = dict(name=heading[1], description=plain(intro), category=categories[-1], fields=fields,
                            source=heading[2], images=images, variants=variants)
    return result


def main():
    zh, en = entries('README.md'), entries('README_EN.md')
    if zh.keys() != en.keys():
        raise ValueError('Chinese and English gallery entries differ')
    skills = []
    for slug, entry in zh.items():
        preview = f'assets/showcase-previews/{slug}.webp' if entry['variants'] else 'placeholder.svg'
        skills.append(dict(id=slug, source=entry['source'], preview=preview,
                           examples=f'examples/{slug}/README.md' if entry['variants'] else 'README.md', images=entry['images'],
                           thumbnails=[f'assets/gallery-thumbnails/{Path(im).parent.name}/{Path(im).stem}.webp' for im in entry['images']],
                           sample_status='generated' if entry['images'] else 'upstream-only',
                           variants=[dict(id=v, preview=f'assets/showcase-previews/{v}.webp') for v in entry['variants']],
                           zh={k:entry[k] for k in ('name','description','category','fields')},
                           en={k:en[slug][k] for k in ('name','description','category','fields')}))
    data = dict(schema_version=1, repository='https://github.com/tuteng0915/Awesome-Codex-ImageGen-Skills',
                provenance='Curated README descriptions and repository-generated samples; upstream licenses apply.',
                skills=skills)
    (ROOT / 'catalog/gallery.json').write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n')
    site = ROOT / '_site'
    if site.exists():
        shutil.rmtree(site)
    shutil.copytree(ROOT / 'gallery', site)
    shutil.copytree(ROOT / 'assets/showcase-previews', site / 'assets/showcase-previews')
    def thumbnail(pair):
        image, target = pair
        dest = ROOT / target
        dest.parent.mkdir(parents=True, exist_ok=True)
        if not dest.exists() or dest.stat().st_mtime < (ROOT / image).stat().st_mtime:
            subprocess.run(['magick',str(ROOT / image),'-auto-orient','-thumbnail','640x640>','-quality','82',str(dest)],check=True)
    if not shutil.which('magick'):
        raise RuntimeError('ImageMagick is required to build gallery thumbnails')
    pairs=[pair for s in skills for pair in zip(s['images'],s['thumbnails'])]
    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(thumbnail, pairs))
    shutil.copytree(ROOT / 'assets/gallery-thumbnails', site / 'assets/gallery-thumbnails')
    (site / 'catalog').mkdir()
    shutil.copy2(ROOT / 'catalog/gallery.json', site / 'catalog/gallery.json')
    (site / '.nojekyll').touch()
    print(f'Built {len(skills)} skills, {sum(len(s["images"]) for s in skills)} image links → {site}')


if __name__ == '__main__':
    main()
