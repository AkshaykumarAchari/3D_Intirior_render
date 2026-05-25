from playwright.sync_api import sync_playwright

def verify_ui():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # Navigate to the frontend server
        page.goto("http://localhost:5173")
        page.wait_for_selector("text=Live Project: Modern Living Room")

        # Take a screenshot
        page.screenshot(path="dashboard_screenshot.png")

        browser.close()

if __name__ == "__main__":
    verify_ui()
