import React, { useState } from 'react';
import { Palette, Check, Sparkles, SlidersHorizontal, X } from 'lucide-react';
import { ThemeId, PRESET_THEMES, CustomThemeColors, getEffectiveTheme } from '../theme/themeConfig';

interface ThemeSelectorProps {
  currentThemeId: ThemeId;
  onSelectTheme: (id: ThemeId) => void;
  customColors: CustomThemeColors;
  onUpdateCustomColors: (colors: CustomThemeColors) => void;
}

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({
  currentThemeId,
  onSelectTheme,
  customColors,
  onUpdateCustomColors,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [localCustom, setLocalCustom] = useState<CustomThemeColors>(customColors);

  const activeConfig = getEffectiveTheme(currentThemeId, customColors);

  const handleApplyCustom = () => {
    onUpdateCustomColors(localCustom);
    onSelectTheme('custom');
    setShowCustomModal(false);
  };

  return (
    <div className="relative">
      {/* Theme Selector Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer"
        title="Change UI Theme & Palette"
      >
        <Palette className="w-3.5 h-3.5" style={{ color: activeConfig.accentColor }} />
        <span className="hidden sm:inline">Theme:</span>
        <span className="font-semibold text-zinc-200">{activeConfig.name.split(' ')[0]}</span>
      </button>

      {/* Theme Dropdown */}
      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-full mt-1.5 w-60 bg-zinc-900 border border-zinc-800 rounded-lg shadow-2xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
            <div className="px-3 py-1.5 text-[10px] font-bold text-zinc-400 uppercase tracking-wider border-b border-zinc-800/80 flex items-center justify-between">
              <span>Preset Color Themes</span>
              <Sparkles className="w-3 h-3 text-emerald-400" />
            </div>

            <div className="py-1">
              {(Object.keys(PRESET_THEMES) as Array<keyof typeof PRESET_THEMES>).map((id) => {
                const theme = PRESET_THEMES[id];
                const isSelected = currentThemeId === id;
                return (
                  <button
                    key={id}
                    onClick={() => {
                      onSelectTheme(id);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-zinc-800/80 transition-colors ${
                      isSelected ? 'bg-zinc-800 font-semibold text-zinc-100' : 'text-zinc-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-zinc-700/80 shadow-sm"
                        style={{ backgroundColor: theme.colorSwatch }}
                      />
                      <span>{theme.name}</span>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                  </button>
                );
              })}
            </div>

            {/* Custom Palette Option */}
            <div className="pt-1 border-t border-zinc-800/80 px-1.5">
              <button
                onClick={() => {
                  setIsOpen(false);
                  setShowCustomModal(true);
                }}
                className={`w-full text-left px-2.5 py-2 text-xs rounded flex items-center justify-between hover:bg-zinc-800/80 transition-colors ${
                  currentThemeId === 'custom' ? 'bg-zinc-800 font-semibold text-emerald-400' : 'text-zinc-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-purple-400" />
                  <span>Custom Color Palette...</span>
                </div>
                {currentThemeId === 'custom' && <Check className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
            </div>
          </div>
        </>
      )}

      {/* Custom Color Palette Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl max-w-md w-full p-5 shadow-2xl relative text-zinc-200">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-4">
              <div className="flex items-center space-x-2">
                <SlidersHorizontal className="w-4 h-4 text-emerald-400" />
                <h3 className="font-bold text-sm text-zinc-100">Custom Color Palette Builder</h3>
              </div>
              <button
                onClick={() => setShowCustomModal(false)}
                className="p-1 text-zinc-400 hover:text-zinc-200 rounded-lg hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Primary Accent Color */}
              <div className="flex items-center justify-between bg-zinc-950 p-3 rounded-lg border border-zinc-800/80">
                <div>
                  <label className="font-semibold text-zinc-200 block">Primary Accent Color</label>
                  <span className="text-[11px] text-zinc-400">Buttons, highlights & borders</span>
                </div>
                <input
                  type="color"
                  value={localCustom.accentColor}
                  onChange={(e) => setLocalCustom({ ...localCustom, accentColor: e.target.value })}
                  className="w-9 h-9 rounded cursor-pointer bg-transparent border border-zinc-700"
                />
              </div>

              {/* App Background Color */}
              <div className="flex items-center justify-between bg-zinc-950 p-3 rounded-lg border border-zinc-800/80">
                <div>
                  <label className="font-semibold text-zinc-200 block">App Background</label>
                  <span className="text-[11px] text-zinc-400">Main background canvas</span>
                </div>
                <input
                  type="color"
                  value={localCustom.bgApp}
                  onChange={(e) => setLocalCustom({ ...localCustom, bgApp: e.target.value })}
                  className="w-9 h-9 rounded cursor-pointer bg-transparent border border-zinc-700"
                />
              </div>

              {/* Panel Background Color */}
              <div className="flex items-center justify-between bg-zinc-950 p-3 rounded-lg border border-zinc-800/80">
                <div>
                  <label className="font-semibold text-zinc-200 block">Panel Background</label>
                  <span className="text-[11px] text-zinc-400">Editor & terminal headers</span>
                </div>
                <input
                  type="color"
                  value={localCustom.bgPanel}
                  onChange={(e) => setLocalCustom({ ...localCustom, bgPanel: e.target.value })}
                  className="w-9 h-9 rounded cursor-pointer bg-transparent border border-zinc-700"
                />
              </div>

              {/* Text Color */}
              <div className="flex items-center justify-between bg-zinc-950 p-3 rounded-lg border border-zinc-800/80">
                <div>
                  <label className="font-semibold text-zinc-200 block">Text Color</label>
                  <span className="text-[11px] text-zinc-400">Primary UI typography</span>
                </div>
                <input
                  type="color"
                  value={localCustom.textColor}
                  onChange={(e) => setLocalCustom({ ...localCustom, textColor: e.target.value })}
                  className="w-9 h-9 rounded cursor-pointer bg-transparent border border-zinc-700"
                />
              </div>
            </div>

            {/* Quick Palette Swatches */}
            <div className="mt-4 pt-3 border-t border-zinc-800">
              <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block mb-2">
                Quick Accent Presets
              </span>
              <div className="flex items-center space-x-2">
                {['#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#ef4444', '#06b6d4', '#14b8a6'].map(
                  (hex) => (
                    <button
                      key={hex}
                      onClick={() => setLocalCustom({ ...localCustom, accentColor: hex })}
                      className="w-6 h-6 rounded-full border border-zinc-700 hover:scale-110 transition-transform cursor-pointer"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  )
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end space-x-2">
              <button
                onClick={() => setShowCustomModal(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                onClick={handleApplyCustom}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 transition-colors"
              >
                Apply Custom Palette
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
