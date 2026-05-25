from playwright.sync_api import sync_playwright
import time
import os
import glob
import shutil

def run_qa_visual():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        # Create a new context with video recording enabled
        context = browser.new_context(
            record_video_dir="qa-artifacts/",
            record_video_size={"width": 1280, "height": 720},
            viewport={"width": 1280, "height": 720}
        )
        page = context.new_page()

        try:
            # 1. Navigate to the local frontend
            page.goto("http://localhost:5173")
            page.wait_for_selector("text=Live Project: Modern Living Room")
            time.sleep(1) # Allow CSS to settle

            # 2. Interact with the standard AI redesign canvas
            # Ensure we are on the 2D tab
            page.locator("button:has-text('AI Redesign')").click()
            time.sleep(0.5)

            # Click the Swap button to trigger generation
            swap_button = page.locator("button:has-text('Swap Floors')")
            if swap_button.is_visible():
                swap_button.click()

            # Wait for mock generation to finish and texture to update
            page.wait_for_selector("text=Render Complete", timeout=10000)
            time.sleep(1) # Allow texture rendering to settle

            # Take screenshot of the populated 2D dashboard
            page.screenshot(path="qa-artifacts/populated_dashboard_2d.png")

            # 3. Toggle to the 3D Splat feature
            page.locator("button:has-text('3D Splat')").click()
            time.sleep(1)

            # Take screenshot of the empty Splat state
            page.screenshot(path="qa-artifacts/splat_viewer_empty.png")

            # Load the demo walkthrough
            page.locator("button:has-text('Load Demo Walkthrough')").click()
            page.wait_for_selector("text=True 3D Walkthrough Active", timeout=5000)
            time.sleep(1)

            # Take final screenshot of the active Splat state
            page.screenshot(path="qa-artifacts/splat_viewer_active.png")

        except Exception as e:
            print(f"QA Script Failed: {e}")
        finally:
            # Close context first to ensure video is saved to disk
            context.close()
            browser.close()

            # Rename the randomly generated webm file to a predictable name
            video_files = glob.glob("qa-artifacts/*.webm")
            if video_files:
                shutil.move(video_files[0], "qa-artifacts/session_recording.webm")

if __name__ == "__main__":
    run_qa_visual()
