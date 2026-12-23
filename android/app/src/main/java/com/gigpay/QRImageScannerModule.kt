package com.gigpay

import android.net.Uri
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.google.mlkit.vision.barcode.BarcodeScanning
import com.google.mlkit.vision.common.InputImage
import java.io.File

class QRImageScannerModule(
    private val reactContext: ReactApplicationContext
) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "QRImageScanner"

    @ReactMethod
    fun scanImage(filePath: String, promise: Promise) {
        try {
            val uri = when {
                filePath.startsWith("content://") || filePath.startsWith("file://") -> Uri.parse(filePath)
                else -> Uri.fromFile(File(filePath))
            }

            val image = InputImage.fromFilePath(reactContext, uri)
            val scanner = BarcodeScanning.getClient()

            scanner.process(image)
                .addOnSuccessListener { barcodes ->
                    val foundCode = barcodes.firstOrNull { barcode ->
                        val value = barcode.rawValue ?: barcode.displayValue
                        !value.isNullOrBlank()
                    }

                    if (foundCode != null) {
                        val result = foundCode.rawValue ?: foundCode.displayValue
                        promise.resolve(result)
                    } else {
                        promise.resolve(null)
                    }
                }
                .addOnFailureListener { exception ->
                    promise.resolve(null)
                }
        } catch (e: Exception) {
            promise.resolve(null)
        }
    }
}
