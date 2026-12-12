// SPDX-License-Identifier: GPL-3.0-only
import Cocoa
import WebKit

final class GameDelegate: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate {
    var window: NSWindow!
    var game: WKWebView!
    let testing = CommandLine.arguments.contains("--smoke")
    func applicationDidFinishLaunching(_ notification: Notification) {
        let bar = NSMenu()
        let main = NSMenuItem()
        let menu = NSMenu()
        menu.addItem(withTitle: "Informazioni su Hotwire 97", action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
        menu.addItem(.separator())
        menu.addItem(withTitle: "Nascondi Hotwire 97", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        menu.addItem(withTitle: "Esci da Hotwire 97", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        main.submenu = menu
        bar.addItem(main)
        NSApp.mainMenu = bar
        let config = WKWebViewConfiguration()
        config.userContentController.add(self, name:"screenMode")
        config.mediaTypesRequiringUserActionForPlayback = []
        let area = NSScreen.main?.visibleFrame ?? NSRect(x:0,y:0,width:1280,height:800)
        let width = min(1440,area.width*0.88,area.height*1.48)
        let frame = NSRect(x:0,y:0,width:width,height:width*0.60)
        window = NSWindow(contentRect:frame,styleMask:[.titled,.closable,.resizable,.miniaturizable],backing:.buffered,defer:false)
        window.title="Hotwire 97"
        window.collectionBehavior = [.fullScreenPrimary]
        window.contentMinSize = NSSize(width:760,height:475)
        window.backgroundColor = .black
        game = WKWebView(frame:frame,configuration:config)
        game.navigationDelegate=self
        window.contentView=game
        window.center()
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps:true)
        window.makeFirstResponder(game)
        guard let file=Bundle.main.url(forResource:"Hotwire97-Mac",withExtension:"html") else {exit(2)}
        game.loadFileURL(file,allowingReadAccessTo:file)
        if testing { DispatchQueue.main.asyncAfter(deadline:.now()+35){exit(3)} }
    }
    func userContentController(_ controller:WKUserContentController,didReceive message:WKScriptMessage){
        if message.frameInfo.isMainFrame && message.name=="screenMode" {window.toggleFullScreen(nil)}
    }
    func webView(_ webView:WKWebView,didFinish navigation:WKNavigation!){
        window.makeFirstResponder(webView)
        if testing { checkReady() }
    }
    func checkReady(){
        game.evaluateJavaScript("Boolean(window.__G && __G.NODELIST.length && document.getElementById('goBtn').textContent.includes('INVIO'))") { result,error in
            if result as? Bool == true {
                self.game.evaluateJavaScript("document.dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',bubbles:true})); __G.G.state==='play' && __G.cars.length>0") { ok,err in
                    if ok as? Bool == true {self.checkAudio(); return}
                    print(String(describing:err));exit(4)
                }
            } else { DispatchQueue.main.asyncAfter(deadline:.now()+0.4){self.checkReady()} }
        }
    }
    func checkAudio(){
        game.evaluateJavaScript("Object.keys(window.__mix.clips).length") { result,_ in
            if (result as? Int) == 21 { print("WebKit started gameplay, populated traffic and decoded all 21 audio samples.");exit(0) }
            DispatchQueue.main.asyncAfter(deadline:.now()+0.4){self.checkAudio()}
        }
    }
    func applicationWillResignActive(_ notification:Notification){game?.evaluateJavaScript("window.hotPause?.()")}
    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication)->Bool {true}
    func applicationShouldTerminate(_ sender:NSApplication)->NSApplication.TerminateReply{
        guard let web=game else {return .terminateNow}
        var done=false
        let finish = {if !done { done=true;sender.reply(toApplicationShouldTerminate:true) }}
        web.evaluateJavaScript("window.hotPause?.()"){_,_ in finish()}
        DispatchQueue.main.asyncAfter(deadline:.now()+1, execute:finish)
        return .terminateLater
    }
}
let app=NSApplication.shared
let delegate=GameDelegate()
app.delegate=delegate
app.setActivationPolicy(.regular)
app.run()
