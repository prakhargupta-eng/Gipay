import Foundation
import UIKit
import React

@objc(ScreenshotProtection)
class ScreenshotProtection: RCTEventEmitter {
    private var hasListeners: Bool = false

    override init() {
        super.init()
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(screenshotTaken),
            name: UIApplication.userDidTakeScreenshotNotification,
            object: nil
        )
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(screenCaptureChanged),
            name: UIScreen.capturedDidChangeNotification,
            object: nil
        )
    }

    deinit {
        NotificationCenter.default.removeObserver(self)
    }

    override func supportedEvents() -> [String]! {
        return [
            "onScreenshotDetected",
            "onScreenRecordingChanged"
        ]
    }

    override func startObserving() {
        hasListeners = true
    }

    override func stopObserving() {
        hasListeners = false
    }

    @objc override static func requiresMainQueueSetup() -> Bool {
        return true
    }

    @objc func enableSecureScreen(
        _ resolve: @escaping RCTPromiseResolveBlock,
        rejecter reject: @escaping RCTPromiseRejectBlock
    ) {
        SecurityProtectionManager.shared.enableProtection()
        resolve(true)
    }

    @objc func disableSecureScreen(
        _ resolve: @escaping RCTPromiseResolveBlock,
        rejecter reject: @escaping RCTPromiseRejectBlock
    ) {
        SecurityProtectionManager.shared.disableProtection()
        resolve(false)
    }

    @objc func isSecureScreenEnabled(
        _ resolve: @escaping RCTPromiseResolveBlock,
        rejecter reject: @escaping RCTPromiseRejectBlock
    ) {
        resolve(SecurityProtectionManager.shared.isSecureActive)
    }

    @objc private func screenshotTaken() {
        if hasListeners {
            sendEvent(
                withName: "onScreenshotDetected",
                body: [
                    "platform": "ios",
                    "timestamp": Date().timeIntervalSince1970 * 1000
                ]
            )
        }
    }

    @objc private func screenCaptureChanged() {
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            let captured = UIScreen.main.isCaptured
            if self.hasListeners {
                self.sendEvent(
                    withName: "onScreenRecordingChanged",
                    body: [
                        "captured": captured,
                        "timestamp": Date().timeIntervalSince1970 * 1000
                    ]
                )
            }
        }
    }

    @objc func isScreenCaptured(
        _ resolve: @escaping RCTPromiseResolveBlock,
        rejecter reject: @escaping RCTPromiseRejectBlock
    ) {
        DispatchQueue.main.async {
            let captured = UIScreen.main.isCaptured
            resolve(captured)
        }
    }
}
