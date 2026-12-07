import React, { useState } from "react";
import { Download, Smartphone, X } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";
import type { Language } from "../types/app";

interface PWAInstallButtonProps {
  lang: Language;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ lang, compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleTrigger = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleTrigger}
        className={
          compact
            ? "inline-flex items-center gap-1.5 min-h-[36px] px-2.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            : "w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-colors"
        }
      >
        {isIOS ? <Smartphone className="w-3.5 h-3.5 shrink-0" /> : <Download className="w-3.5 h-3.5 shrink-0" />}
        <span>
          {isInstallable
            ? lang === "vi"
              ? "Cài App"
              : "Install App"
            : lang === "vi"
              ? "Cài lên điện thoại"
              : "Add to Home"}
        </span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">
                {lang === "vi" ? "Cài SocialFlow ra màn hình chính" : "Install SocialFlow App"}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-500 hover:text-slate-900 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {isIOS ? (
              <ol className="space-y-2 text-xs text-slate-600 leading-relaxed list-decimal pl-4">
                <li>
                  {lang === "vi"
                    ? "Bấm nút Chia sẻ (biểu tượng mũi tên hướng lên) trên thanh công cụ Safari."
                    : "Tap the Share button in the Safari toolbar."}
                </li>
                <li>
                  {lang === "vi"
                    ? "Cuộn xuống chọn 'Thêm vào Màn hình chính' (Add to Home Screen)."
                    : "Scroll down and tap 'Add to Home Screen'."}
                </li>
                <li>
                  {lang === "vi"
                    ? "Bấm 'Thêm' để mở SocialFlow toàn màn hình mượt như ứng dụng thật kể cả khi ngoại tuyến."
                    : "Tap 'Add' to launch SocialFlow standalone with offline support."}
                </li>
              </ol>
            ) : (
              <ol className="space-y-2 text-xs text-slate-600 leading-relaxed list-decimal pl-4">
                <li>
                  {lang === "vi"
                    ? "Mở menu trình duyệt Chrome / Edge (biểu tượng 3 chấm góc phải trên)."
                    : "Open the Chrome / Edge browser menu."}
                </li>
                <li>
                  {lang === "vi"
                    ? "Chọn 'Cài đặt ứng dụng' hoặc 'Thêm vào màn hình chính'."
                    : "Select 'Install app' or 'Add to Home Screen'."}
                </li>
                <li>
                  {lang === "vi"
                    ? "Ứng dụng sẽ tự lưu bộ nhớ đệm để bạn làm việc ngay cả khi mất mạng."
                    : "The app caches locally so you can work seamlessly offline."}
                </li>
              </ol>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white transition-colors"
            >
              {lang === "vi" ? "Đã hiểu" : "Got it"}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
