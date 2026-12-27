// Kareleri ve sesi mp4 yapar: swift tools/film/birlestir.swift <kare klasörü> <ses.wav> <çıktı.mp4> <genişlik> <yükseklik> [kbit]
import AVFoundation
import CoreImage
let a = CommandLine.arguments, W = Int(a[4])!, H = Int(a[5])!, cikti = URL(fileURLWithPath: a[3])
try? FileManager.default.removeItem(at: cikti)
let yazici = try! AVAssetWriter(outputURL: cikti, fileType: .mp4); yazici.shouldOptimizeForNetworkUse = true
let renk = [AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2, AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2, AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2]
let v = AVAssetWriterInput(mediaType: .video, outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: W, AVVideoHeightKey: H, AVVideoColorPropertiesKey: renk,
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: a.count > 6 ? Int(a[6])! * 1000 : 3_900_000, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel, AVVideoMaxKeyFrameIntervalKey: 60]])
let uyar = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: v, sourcePixelBufferAttributes: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: H])
let s = AVAssetWriterInput(mediaType: .audio, outputSettings: [AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: 44100, AVNumberOfChannelsKey: 2, AVEncoderBitRateKey: 160_000])
yazici.add(v); yazici.add(s)
let ses = AVURLAsset(url: URL(fileURLWithPath: a[2])), okur = try! AVAssetReader(asset: ses)
let kanal = AVAssetReaderTrackOutput(track: ses.tracks(withMediaType: .audio)[0], outputSettings: [AVFormatIDKey: kAudioFormatLinearPCM, AVLinearPCMBitDepthKey: 16, AVLinearPCMIsFloatKey: false, AVLinearPCMIsBigEndianKey: false, AVLinearPCMIsNonInterleaved: false])
okur.add(kanal); okur.startReading(); yazici.startWriting(); yazici.startSession(atSourceTime: .zero)
let kareler = try! FileManager.default.contentsOfDirectory(atPath: a[1]).filter { $0.hasSuffix(".jpg") }.sorted(), cizer = CIContext(), grup = DispatchGroup()
var i = 0; grup.enter()
v.requestMediaDataWhenReady(on: DispatchQueue(label: "v")) {
  while v.isReadyForMoreMediaData {
    if i == kareler.count { v.markAsFinished(); grup.leave(); return }
    autoreleasepool {
      var p: CVPixelBuffer?; CVPixelBufferPoolCreatePixelBuffer(nil, uyar.pixelBufferPool!, &p)
      cizer.render(CIImage(contentsOf: URL(fileURLWithPath: a[1] + "/" + kareler[i]))!, to: p!, bounds: CGRect(x: 0, y: 0, width: W, height: H), colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
      uyar.append(p!, withPresentationTime: CMTime(value: CMTimeValue(i), timescale: 30)); i += 1
    }
  }
}
grup.enter()
s.requestMediaDataWhenReady(on: DispatchQueue(label: "s")) {
  while s.isReadyForMoreMediaData { if let b = kanal.copyNextSampleBuffer() { s.append(b) } else { s.markAsFinished(); grup.leave(); return } }
}
grup.wait(); let bitti = DispatchSemaphore(value: 0); yazici.finishWriting { bitti.signal() }; bitti.wait()
print(yazici.status == .completed ? "tamam \(i) kare" : "HATA \(String(describing: yazici.error))")
