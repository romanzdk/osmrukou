# /// script
# requires-python = ">=3.11"
# dependencies = ["playwright"]
# ///
"""Exercise local service pages in a browser with all network requests intercepted."""

import re
import shutil
from pathlib import Path
from urllib.parse import urlparse
from xml.etree import ElementTree

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://osmrukou.cz/"
SLUGS = ("poptavky", "faktury", "soubory", "skoleni-ai", "asistent", "zapisy")


def check(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 850}, reduced_motion="reduce")
    page.set_default_timeout(5000)
    errors, sent = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def respond(route):
        url = urlparse(route.request.url)
        if url.hostname == "osmrukou.cz":
            path = ROOT / (url.path.lstrip("/") or "index.html")
            if path.is_file() and path.resolve().is_relative_to(ROOT):
                return route.fulfill(path=path)
            errors.append(url.path)
        elif url.hostname == "osmrukou-kontakt.romanzdk.workers.dev":
            if route.request.method == "POST":
                sent.append(route.request.post_data_json)
            return route.fulfill(status=status, headers={"Access-Control-Allow-Origin": SITE[:-1]})
        elif url.hostname == "static.cloudflareinsights.com":
            return route.fulfill(body="", content_type="application/javascript")
        route.abort()

    page.route("**/*", respond)
    page.goto(SITE + "?z=Partner-Web")
    directory = page.locator("#sluzby-rozcestnik")
    expect(directory).to_be_visible()
    links = directory.locator("a").evaluate_all("links => links.map(a => a.href)")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    for price in page.locator("#sluzby .cena").all():
        expect(price).to_be_visible()
    for heading, body in (("#proc-osm h2", "#proc-osm-obsah"), (".proof-head h3", "#praxe")):
        if width <= 640:
            expect(page.locator(body)).to_be_hidden()
            page.locator(heading + " button").click()
        expect(page.locator(body)).to_be_visible()
    titles = set()
    for slug in SLUGS:
        url = SITE + slug + ".html"
        assert url + "?z=partner-web" in links, slug
        page.goto(url + "?z=partner-web")
        expect(page.locator("form")).to_be_visible()
        expect(page.locator("h1")).to_have_count(1)
        expect(page.locator('link[rel="canonical"]')).to_have_attribute("href", url)
        titles.add(page.title())
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (width, slug)
        video = page.locator("video")
        assert video.evaluate("v => v.controls && !v.autoplay")
        video.evaluate("v => v.play()")
        assert video.evaluate("v => v.duration") == 16
        video.evaluate("v => v.pause()")
        faq = page.locator(".service-faq details")
        assert faq.count() >= 3
        faq.first.locator("summary").click()
        assert faq.first.evaluate("el => el.open")
        page.locator("#email").fill("test@example.org")
        message = page.locator("textarea")
        message.fill("Test bez doručení")
        for status, phrase in [(502, "nepodařilo"), (204, "Děkuji")]:
            page.locator('button[type="submit"]').click()
            expect(page.locator("#stav")).to_contain_text(phrase)
            assert sent[-1]["source"] == "partner-web" and sent[-1]["service"] == slug
            if status == 502:
                expect(message).to_have_value("Test bez doručení")
        expect(page.locator("form")).to_be_hidden()
        assert not errors, errors
    assert len(titles) == len(SLUGS) and len(sent) == 2 * len(SLUGS)

    partner_url = SITE + "partneri.html"
    page.goto(SITE + "?z=Partner-Web")
    foot_links = page.locator(".foot-links a").evaluate_all("links => links.map(a => a.href)")
    assert partner_url + "?z=partner-web" in foot_links
    page.goto(partner_url + "?z=partner-web")
    expect(page.locator("form")).to_be_visible()
    expect(page.locator("h1")).to_have_count(1)
    expect(page.locator('link[rel="canonical"]')).to_have_attribute("href", partner_url)
    assert page.title() not in titles
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (width, "partneri")
    faq = page.locator(".service-faq details")
    assert faq.count() >= 4
    faq.first.locator("summary").click()
    assert faq.first.evaluate("el => el.open")
    page.locator("#email").fill("partner@example.org")
    message = page.locator("textarea")
    message.fill("Test partnerství")
    for status, phrase in [(502, "nepodařilo"), (204, "Děkuji")]:
        page.locator('button[type="submit"]').click()
        expect(page.locator("#stav")).to_contain_text(phrase)
        assert sent[-1]["source"] == "partner-web" and sent[-1]["service"] == "partneri"
        if status == 502:
            expect(message).to_have_value("Test partnerství")
    expect(page.locator("form")).to_be_hidden()
    assert not errors, errors

    checklist_url = SITE + "checklist.html"
    page.goto(SITE + "?z=Partner-Web")
    foot_links = page.locator(".foot-links a").evaluate_all("links => links.map(a => a.href)")
    assert checklist_url + "?z=partner-web" in foot_links
    page.goto(checklist_url + "?z=partner-web")
    expect(page.locator("h1")).to_have_count(1)
    expect(page.locator('link[rel="canonical"]')).to_have_attribute("href", checklist_url)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (width, "checklist")
    boxes = page.locator(".checklist input")
    expect(boxes).to_have_count(10)
    page.locator(".checklist label").first.click()
    expect(boxes.first).to_be_checked()
    expect(page.locator(".js-copy")).to_have_attribute("data-copy", checklist_url)
    expect(page.locator(".js-copy")).to_be_visible()
    page.evaluate("window.print = () => { window.printed = true }")
    page.locator("#tisk").click()
    assert page.evaluate("window.printed")
    pdf = page.pdf(format="A4", print_background=True)
    assert len(re.findall(rb"/Type\s*/Page\b", pdf)) == 1
    page.locator("#email").fill("test@example.org")
    page.locator("textarea").fill("Zasekli jsme se u bodu 5")
    status = 204
    page.locator('button[type="submit"]').click()
    expect(page.locator("#stav")).to_contain_text("Děkuji")
    assert sent[-1]["source"] == "partner-web" and sent[-1]["service"] == "checklist"
    assert not errors, errors
    page.close()
    print(f"{width} px OK")


if __name__ == "__main__":
    urls = {e.text for e in ElementTree.parse(ROOT / "sitemap.xml").iterfind(".//{*}loc")}
    assert {SITE + slug + ".html" for slug in (*SLUGS, "partneri", "checklist")} <= urls
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("brave-browser"))
        for width in (320, 390, 1280):
            check(browser, width)
        browser.close()
