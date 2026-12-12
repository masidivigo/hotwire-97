import AppKit
let image=NSImage(size:NSSize(width:1024,height:1024))
image.lockFocus()
func fill(_ color:Int){
    NSColor(srgbRed:CGFloat(color>>16)/255,green:CGFloat((color>>8)&255)/255,blue:CGFloat(color&255)/255,alpha:1).setFill()
}
fill(0x10131c)
let edge=NSBezierPath(roundedRect:NSRect(x:65,y:65,width:894,height:894),xRadius:194,yRadius:194)
edge.fill();edge.addClip()
func shape(_ c:Int,_ points:[[Int]]){
    let path=NSBezierPath()
    for (i,p) in points.enumerated(){
        let v=NSPoint(x:CGFloat(p[0])*9.48,y:1024-CGFloat(p[1])*9.48)
        if i==0 {path.move(to:v)}else{path.line(to:v)}
    }
    path.close();fill(c);path.fill()
}
shape(0xee4637,[[0,78],[108,55],[108,69],[0,92]])
shape(0xee4637,[[0,95],[108,72],[108,76],[0,99]])
shape(0xffd23f,[[24,32],[57,32],[49,74],[37,74],[40,59],[19,59]])
shape(0x10131c,[[33,41],[31,50],[42,50],[44,41]])
shape(0xfff4d9,[[60,32],[90,32],[88,42],[67,74],[54,74],[76,42],[58,42]])
image.unlockFocus()
try NSBitmapImageRep(data:image.tiffRepresentation!)!.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:"icon.png"))
