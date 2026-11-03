import Capacitor
import UIKit

// MailOpener — Capacitor native plugin
// UIApplication.shared.open() ile mailto: URL'lerini sistem Mail.app üzerinden açar.
// JavaScript: Capacitor.Plugins.MailOpener.open({ url: 'mailto:...' })
@objc(MailOpenerPlugin)
public class MailOpenerPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "MailOpenerPlugin"
    public let jsName = "MailOpener"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "open", returnType: CAPPluginReturnPromise)
    ]

    @objc func open(_ call: CAPPluginCall) {
        guard let urlStr = call.getString("url"),
              let url = URL(string: urlStr) else {
            call.reject("Geçersiz URL")
            return
        }
        DispatchQueue.main.async {
            UIApplication.shared.open(url, options: [:]) { success in
                if success {
                    call.resolve(["opened": true])
                } else {
                    call.reject("URL açılamadı: \(urlStr)")
                }
            }
        }
    }
}
