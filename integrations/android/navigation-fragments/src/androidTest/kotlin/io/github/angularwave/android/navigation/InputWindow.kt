package io.github.angularwave.android.navigation

import android.app.Activity
import android.os.Build
import android.os.SystemClock
import androidx.test.core.app.ActivityScenario
import androidx.test.platform.app.InstrumentationRegistry
import androidx.test.uiautomator.By
import androidx.test.uiautomator.UiDevice

private const val FOCUS_TIMEOUT_MS = 10_000L
private const val POLL_INTERVAL_MS = 50L

// An idle main thread can precede the window manager's transfer of input focus.
internal fun <T : Activity> ActivityScenario<T>.awaitWindowFocus(overlay: Boolean = false) {
    val instrumentation = InstrumentationRegistry.getInstrumentation()
    val device = UiDevice.getInstance(instrumentation)
    val appWindow = By.Window.pkg(instrumentation.targetContext.packageName).focused(true)
    val systemPrompt = By.Window.pkg("android").title("System UI isn't responding").focused(true)
    val deadline = SystemClock.uptimeMillis() + FOCUS_TIMEOUT_MS
    do {
        if (device.hasWindow(appWindow)) {
            var activityFocused = false
            onActivity { activity -> activityFocused = activity.hasWindowFocus() }
            // A modal overlay owns focus in the app while its activity does not.
            if (activityFocused != overlay) return
        } else if (Build.HARDWARE == "ranchu" && device.hasWindow(systemPrompt)) {
            // A busy emulator can show this system prompt well after boot completes.
            device.findObject(By.res("android", "aerr_wait"))?.click()
        }
        SystemClock.sleep(POLL_INTERVAL_MS)
    } while (SystemClock.uptimeMillis() < deadline)
    val target = if (overlay) "Overlay" else "Activity"
    throw AssertionError("$target did not receive input focus within ${FOCUS_TIMEOUT_MS}ms")
}
