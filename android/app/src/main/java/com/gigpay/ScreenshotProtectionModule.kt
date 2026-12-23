package com.gigpay

import android.app.Activity
import android.database.ContentObserver
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.MediaStore
import android.view.WindowManager
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.DeviceEventManagerModule

class ScreenshotProtectionModule(
    private val reactContext: ReactApplicationContext
) : ReactContextBaseJavaModule(reactContext), LifecycleEventListener {

    private var screenCaptureCallback: Activity.ScreenCaptureCallback? = null
    private var contentObserver: ContentObserver? = null
    private var isListeningForScreenshots = false
    private var listenerCount = 0
    private var lastEventTime = 0L

    private val activityInstance: Activity?
        get() = reactApplicationContext.currentActivity

    init {
        reactContext.addLifecycleEventListener(this)
    }

    override fun getName(): String {
        return "ScreenshotProtection"
    }

    @ReactMethod
    fun enableSecureScreen(promise: Promise) {
        val activity = activityInstance
        if (activity == null) {
            promise.reject("E_NO_ACTIVITY", "Current activity is null")
            return
        }

        activity.runOnUiThread {
            try {
                activity.window?.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
                promise.resolve(true)
            } catch (e: Exception) {
                promise.reject("E_ENABLE_SECURE_SCREEN", e.message, e)
            }
        }
    }

    @ReactMethod
    fun disableSecureScreen(promise: Promise) {
        val activity = activityInstance
        if (activity == null) {
            promise.reject("E_NO_ACTIVITY", "Current activity is null")
            return
        }

        activity.runOnUiThread {
            try {
                activity.window?.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
                promise.resolve(false)
            } catch (e: Exception) {
                promise.reject("E_DISABLE_SECURE_SCREEN", e.message, e)
            }
        }
    }

    @ReactMethod
    fun isSecureScreenEnabled(promise: Promise) {
        val activity = activityInstance
        if (activity == null) {
            promise.reject("E_NO_ACTIVITY", "Current activity is null")
            return
        }

        activity.runOnUiThread {
            val window = activity.window
            if (window != null) {
                val flags = window.attributes.flags
                val isSecure: Boolean = (flags and WindowManager.LayoutParams.FLAG_SECURE) != 0
                promise.resolve(isSecure)
            } else {
                promise.resolve(false)
            }
        }
    }

    @ReactMethod
    fun isScreenshotDetectionSupported(promise: Promise) {
        // Supported on all modern Android devices via ScreenCaptureCallback (API 34+) or MediaStore observer
        promise.resolve(true)
    }

    @ReactMethod
    fun startScreenshotListener(promise: Promise) {
        isListeningForScreenshots = true
        registerCallbacksIfPossible()
        promise.resolve(true)
    }

    @ReactMethod
    fun stopScreenshotListener(promise: Promise) {
        isListeningForScreenshots = false
        unregisterCallbacksIfPossible()
        promise.resolve(true)
    }

    private fun registerCallbacksIfPossible() {
        if (!isListeningForScreenshots) return

        // 1. Android 14+ Official ScreenCaptureCallback
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            val activity = activityInstance
            if (activity != null && screenCaptureCallback == null) {
                val callback = Activity.ScreenCaptureCallback {
                    dispatchScreenshotEvent("screen_capture_callback")
                }
                screenCaptureCallback = callback
                try {
                    activity.registerScreenCaptureCallback(
                        activity.mainExecutor,
                        callback
                    )
                } catch (e: Exception) {
                    // Ignored
                }
            }
        }

        // 2. MediaStore ContentObserver (Supports Android 10, 11, 12, 13, 14, 15)
        if (contentObserver == null) {
            val observer = object : ContentObserver(Handler(Looper.getMainLooper())) {
                override fun onChange(selfChange: Boolean, uri: Uri?) {
                    super.onChange(selfChange, uri)
                    dispatchScreenshotEvent("content_observer")
                }
            }
            contentObserver = observer
            try {
                reactContext.contentResolver.registerContentObserver(
                    MediaStore.Images.Media.EXTERNAL_CONTENT_URI,
                    true,
                    observer
                )
            } catch (e: Exception) {
                // Ignored
            }
        }
    }

    private fun unregisterCallbacksIfPossible() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            val activity = activityInstance
            val callback = screenCaptureCallback
            if (activity != null && callback != null) {
                try {
                    activity.unregisterScreenCaptureCallback(callback)
                } catch (e: Exception) {
                    // Ignored
                }
                screenCaptureCallback = null
            }
        }

        val observer = contentObserver
        if (observer != null) {
            try {
                reactContext.contentResolver.unregisterContentObserver(observer)
            } catch (e: Exception) {
                // Ignored
            }
            contentObserver = null
        }
    }

    private fun dispatchScreenshotEvent(source: String) {
        val now = System.currentTimeMillis()
        if (now - lastEventTime > 1500) { // debounce multiple notifications
            lastEventTime = now
            val params = Arguments.createMap().apply {
                putString("platform", "android")
                putDouble("timestamp", now.toDouble())
                putString("source", source)
            }
            sendEvent("onScreenshotDetected", params)
        }
    }

    private fun sendEvent(eventName: String, params: WritableMap?) {
        if (reactContext.hasActiveReactInstance()) {
            reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                .emit(eventName, params)
        }
    }

    @ReactMethod
    fun addListener(eventName: String) {
        listenerCount++
        if (eventName == "onScreenshotDetected") {
            isListeningForScreenshots = true
            registerCallbacksIfPossible()
        }
    }

    @ReactMethod
    fun removeListeners(count: Int) {
        listenerCount = (listenerCount - count).coerceAtLeast(0)
        if (listenerCount == 0) {
            isListeningForScreenshots = false
            unregisterCallbacksIfPossible()
        }
    }

    override fun onHostResume() {
        if (isListeningForScreenshots) {
            registerCallbacksIfPossible()
        }
    }

    override fun onHostPause() {
        unregisterCallbacksIfPossible()
    }

    override fun onHostDestroy() {
        unregisterCallbacksIfPossible()
        reactContext.removeLifecycleEventListener(this)
    }
}
