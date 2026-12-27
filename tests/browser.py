"""Real browser integration test. Run from the project root."""
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch()
    tab=browser.new_page(viewport={'width':1440,'height':960})
    errors=[]
    tab.on('pageerror',lambda e:errors.append(str(e)))
    tab.goto(Path('ManualFill.html').resolve().as_uri())
    tab.locator('#nav button').nth(1).click()
    tab.locator('#nextPage').click()
    assert '21–40' in tab.locator('#hits').inner_text()
    tab.locator('#prevPage').click()
    tab.locator('#searchTerm').fill('tower fan')
    tab.locator('#target').select_option('DE')
    assert '1 条结果' in tab.locator('#hits').inner_text()
    assert tab.locator('#hits bdi').all_text_contents()==['Turmventilator']
    tab.locator('#resetSearch').click()
    tab.locator('#nav button').nth(0).click()
    tab.locator('#lang').click()
    tab.locator('#start').click()
    tab.get_by_text('Apply first references',exact=True).click()
    tab.get_by_text('Undo',exact=True).click()
    tab.get_by_text('First step only',exact=True).click()
    tab.get_by_text('Apply first references',exact=True).click()
    tab.get_by_text('New version',exact=True).click()
    tab.locator('#yes').click()
    with tab.expect_download() as event:
        tab.get_by_text('Export this version',exact=True).click()
    event.value.save_as('browser-result.xlsx')
    assert not errors,errors
    browser.close()
