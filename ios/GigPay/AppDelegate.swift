import UIKit
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider
import FirebaseCore
import FirebaseMessaging
import RNBootSplash
import UserNotifications
import GoogleMaps

extension UIWindow {
  func makeSecure() {
    DispatchQueue.main.async {
      if self.viewWithTag(999888) != nil {
        return
      }

      let secureField = UITextField()
      secureField.tag = 999888
      secureField.isSecureTextEntry = true
      secureField.isUserInteractionEnabled = false

      self.addSubview(secureField)
      self.sendSubviewToBack(secureField)

      self.layer.superlayer?.addSublayer(secureField.layer)

      // On iOS 17 & iOS 18, the secure canvas is the last sublayer; fallback to first on earlier versions
      if let secureLayer = secureField.layer.sublayers?.last {
        secureLayer.addSublayer(self.layer)
      } else if let firstLayer = secureField.layer.sublayers?.first {
        firstLayer.addSublayer(self.layer)
      }
    }
  }

  func removeSecure() {
    DispatchQueue.main.async {
      if let secureField = self.viewWithTag(999888) {
        secureField.removeFromSuperview()
      }
    }
  }

  var isSecureActive: Bool {
    return self.viewWithTag(999888) != nil
  }
}

@objc public class SecurityProtectionManager: NSObject {
  @objc public static let shared = SecurityProtectionManager()

  @objc public var isSecureActive: Bool {
    var active = false
    if Thread.isMainThread {
      active = (UIApplication.shared.delegate as? AppDelegate)?.window?.isSecureActive ?? false
    } else {
      DispatchQueue.main.sync {
        active = (UIApplication.shared.delegate as? AppDelegate)?.window?.isSecureActive ?? false
      }
    }
    return active
  }

  private override init() {
    super.init()
  }

  @objc public func enableProtection() {
    // DispatchQueue.main.async {
    //   for window in self.getAllWindows() {
    //     window.makeSecure()
    //   }
    // }
  }

  @objc public func disableProtection() {
    DispatchQueue.main.async {
      for window in self.getAllWindows() {
        window.removeSecure()
      }
    }
  }

  private func getAllWindows() -> [UIWindow] {
    var windows: [UIWindow] = []
    if let delegateWindow = (UIApplication.shared.delegate as? AppDelegate)?.window {
      windows.append(delegateWindow)
    }
    for scene in UIApplication.shared.connectedScenes {
      if let windowScene = scene as? UIWindowScene {
        for window in windowScene.windows {
          if !windows.contains(window) {
            windows.append(window)
          }
        }
      }
    }
    for window in UIApplication.shared.windows {
      if !windows.contains(window) {
        windows.append(window)
      }
    }
    return windows
  }
}

@main
class AppDelegate: UIResponder, UIApplicationDelegate, UNUserNotificationCenterDelegate {
  var window: UIWindow?

  var reactNativeDelegate: ReactNativeDelegate?
  var reactNativeFactory: RCTReactNativeFactory?

  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    FirebaseApp.configure()
    // Safely parse the .env file directly from the app bundle!
    if let envPath = Bundle.main.path(forResource: ".env", ofType: nil),
       let envContent = try? String(contentsOfFile: envPath) {
      for line in envContent.split(separator: "\n") {
        if line.hasPrefix("GOOGLE_MAPS_API_KEY=") {
          let key = String(line.dropFirst("GOOGLE_MAPS_API_KEY=".count)).trimmingCharacters(in: .whitespacesAndNewlines)
          GMSServices.provideAPIKey(key)
          break
        }
      }
    } else {
      print("Warning: GOOGLE_MAPS_API_KEY is missing or .env is not bundled")
    }

    // Set notification delegate
    UNUserNotificationCenter.current().delegate = self
    application.registerForRemoteNotifications()

    let delegate = ReactNativeDelegate()
    let factory = RCTReactNativeFactory(delegate: delegate)
    delegate.dependencyProvider = RCTAppDependencyProvider()

    reactNativeDelegate = delegate
    reactNativeFactory = factory

    let win = UIWindow(frame: UIScreen.main.bounds)
    window = win

    factory.startReactNative(
      withModuleName: "GigPay",
      in: win,
      launchOptions: launchOptions
    )

    // Secure window against screenshots & recordings on iOS
    // DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) {
    //   win.makeSecure()
    // }

    return true
  }

  // Handle remote notification registration
  func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
    Messaging.messaging().apnsToken = deviceToken
  }

  func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
    print("Failed to register for remote notifications: \(error.localizedDescription)")
  }

  // Handle foreground notifications
  func userNotificationCenter(_ center: UNUserNotificationCenter,
                              willPresent notification: UNNotification,
                              withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
    completionHandler([[.banner, .list, .sound]])
  }

  // Automatically clear app icon badge when app becomes active
  func applicationDidBecomeActive(_ application: UIApplication) {
    if #available(iOS 16.0, *) {
      UNUserNotificationCenter.current().setBadgeCount(0) { error in
        if let error = error {
          print("Failed to reset badge count: \(error.localizedDescription)")
        }
      }
    } else {
      application.applicationIconBadgeNumber = 0
    }
  }
}

class ReactNativeDelegate: RCTDefaultReactNativeFactoryDelegate {
  override func sourceURL(for bridge: RCTBridge) -> URL? {
    self.bundleURL()
  }

  override func bundleURL() -> URL? {
#if DEBUG
    RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
#else
    Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }

  override func customize(_ rootView: RCTRootView) {
    super.customize(rootView)
    RNBootSplash.initWithStoryboard("BootSplash", rootView: rootView)
  }
}
