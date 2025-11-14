import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  FileText, Save, RotateCcw, Download, Upload, Plus, X, Search, 
  Settings, Moon, Sun, ZoomIn, ZoomOut, Copy, Scissors, 
  CornerDownLeft, AlignLeft, Type, Palette, Eye, EyeOff,
  Maximize2, Minimize2, Clock, BookOpen, Hash
} from 'lucide-react';

function App() {
  const [tabs, setTabs] = useState([
    { id: 1, title: 'Untitled-1', content: '', lastSaved: null, isModified: false }
  ]);
  const [activeTab, setActiveTab] = useState(1);
  const [theme, setTheme] = useState('light');
  const [fontSize, setFontSize] = useState(14);
  const [wordWrap, setWordWrap] = useState(true);
  const [showLineNumbers, setShowLineNumbers] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showFind, setShowFind] = useState(false);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [showStats, setShowStats] = useState(true);
  const [fontFamily, setFontFamily] = useState('mono');
  
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const currentTab = tabs.find(tab => tab.id === activeTab);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedTabs = localStorage.getItem('notepad-tabs');
    const savedActiveTab = localStorage.getItem('notepad-active-tab');
    const savedTheme = localStorage.getItem('notepad-theme');
    const savedFontSize = localStorage.getItem('notepad-font-size');
    const savedWordWrap = localStorage.getItem('notepad-word-wrap');
    const savedLineNumbers = localStorage.getItem('notepad-line-numbers');
    const savedFontFamily = localStorage.getItem('notepad-font-family');

    if (savedTabs) {
      setTabs(JSON.parse(savedTabs));
    }
    if (savedActiveTab) {
      setActiveTab(parseInt(savedActiveTab));
    }
    if (savedTheme) {
      setTheme(savedTheme);
    }
    if (savedFontSize) {
      setFontSize(parseInt(savedFontSize));
    }
    if (savedWordWrap) {
      setWordWrap(JSON.parse(savedWordWrap));
    }
    if (savedLineNumbers) {
      setShowLineNumbers(JSON.parse(savedLineNumbers));
    }
    if (savedFontFamily) {
      setFontFamily(savedFontFamily);
    }
  }, []);

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem('notepad-theme', theme);
    localStorage.setItem('notepad-font-size', fontSize.toString());
    localStorage.setItem('notepad-word-wrap', JSON.stringify(wordWrap));
    localStorage.setItem('notepad-line-numbers', JSON.stringify(showLineNumbers));
    localStorage.setItem('notepad-font-family', fontFamily);
  }, [theme, fontSize, wordWrap, showLineNumbers, fontFamily]);

  // Auto-save functionality
  const saveContent = useCallback(() => {
    setIsAutoSaving(true);
    localStorage.setItem('notepad-tabs', JSON.stringify(tabs));
    localStorage.setItem('notepad-active-tab', activeTab.toString());
    
    const updatedTabs = tabs.map(tab => 
      tab.id === activeTab 
        ? { ...tab, lastSaved: new Date().toLocaleString(), isModified: false }
        : tab
    );
    setTabs(updatedTabs);
    
    setTimeout(() => setIsAutoSaving(false), 500);
  }, [tabs, activeTab]);

  // Auto-save every 3 seconds when content changes
  useEffect(() => {
    if (currentTab?.content && currentTab.isModified) {
      const timer = setTimeout(saveContent, 3000);
      return () => clearTimeout(timer);
    }
  }, [currentTab?.content, currentTab?.isModified, saveContent]);

  const updateTabContent = (content) => {
    setTabs(tabs.map(tab => 
      tab.id === activeTab 
        ? { ...tab, content, isModified: true }
        : tab
    ));
  };

  const createNewTab = () => {
    const newId = Math.max(...tabs.map(t => t.id)) + 1;
    const newTab = {
      id: newId,
      title: `Untitled-${newId}`,
      content: '',
      lastSaved: null,
      isModified: false
    };
    setTabs([...tabs, newTab]);
    setActiveTab(newId);
  };

  const closeTab = (tabId) => {
    if (tabs.length === 1) return;
    
    const tabToClose = tabs.find(t => t.id === tabId);
    if (tabToClose?.isModified) {
      if (!window.confirm('You have unsaved changes. Are you sure you want to close this tab?')) {
        return;
      }
    }

    const newTabs = tabs.filter(tab => tab.id !== tabId);
    setTabs(newTabs);
    
    if (activeTab === tabId) {
      setActiveTab(newTabs[0].id);
    }
  };

  const handleDownload = () => {
    if (!currentTab) return;
    
    const element = document.createElement('a');
    const file = new Blob([currentTab.content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${currentTab.title}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleUpload = (event) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'text/plain') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result;
        const newId = Math.max(...tabs.map(t => t.id)) + 1;
        const newTab = {
          id: newId,
          title: file.name.replace('.txt', ''),
          content: content,
          lastSaved: null,
          isModified: false
        };
        setTabs([...tabs, newTab]);
        setActiveTab(newId);
      };
      reader.readAsText(file);
    }
    event.target.value = '';
  };

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear all content? This action cannot be undone.')) {
      updateTabContent('');
    }
  };

  const handleFind = () => {
    if (!findText || !textareaRef.current) return;
    
    const textarea = textareaRef.current;
    const content = textarea.value.toLowerCase();
    const searchText = findText.toLowerCase();
    const index = content.indexOf(searchText);
    
    if (index !== -1) {
      textarea.focus();
      textarea.setSelectionRange(index, index + findText.length);
    }
  };

  const handleReplace = () => {
    if (!findText || !currentTab) return;
    
    const newContent = currentTab.content.replace(new RegExp(findText, 'g'), replaceText);
    updateTabContent(newContent);
  };

  const insertText = (text) => {
    if (!textareaRef.current) return;
    
    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentContent = currentTab?.content || '';
    
    const newContent = currentContent.substring(0, start) + text + currentContent.substring(end);
    updateTabContent(newContent);
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + text.length, start + text.length);
    }, 0);
  };

  const copyToClipboard = () => {
    if (textareaRef.current) {
      const selectedText = textareaRef.current.value.substring(
        textareaRef.current.selectionStart,
        textareaRef.current.selectionEnd
      );
      navigator.clipboard.writeText(selectedText || currentTab?.content || '');
    }
  };

  const getStats = () => {
    const content = currentTab?.content || '';
    const words = content.trim() ? content.trim().split(/\s+/).length : 0;
    const chars = content.length;
    const charsNoSpaces = content.replace(/\s/g, '').length;
    const lines = content.split('\n').length;
    const paragraphs = content.split(/\n\s*\n/).filter(p => p.trim()).length;
    
    return { words, chars, charsNoSpaces, lines, paragraphs };
  };

  const stats = getStats();

  const getFontFamilyClass = () => {
    switch (fontFamily) {
      case 'mono': return 'font-mono';
      case 'sans': return 'font-sans';
      case 'serif': return 'font-serif';
      default: return 'font-mono';
    }
  };

  const getLineNumbers = () => {
    if (!showLineNumbers || !currentTab?.content) return null;
    
    const lines = currentTab.content.split('\n');
    return lines.map((_, index) => (
      <div key={index} className="text-right pr-2 text-gray-400 select-none text-sm leading-relaxed">
        {index + 1}
      </div>
    ));
  };

  const themeClasses = {
    light: {
      bg: 'bg-gradient-to-br from-blue-50 via-white to-purple-50',
      cardBg: 'bg-white',
      text: 'text-gray-900',
      border: 'border-gray-200',
      headerBg: 'bg-white'
    },
    dark: {
      bg: 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900',
      cardBg: 'bg-gray-800',
      text: 'text-gray-100',
      border: 'border-gray-600',
      headerBg: 'bg-gray-800'
    },
    sepia: {
      bg: 'bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50',
      cardBg: 'bg-amber-50',
      text: 'text-amber-900',
      border: 'border-amber-200',
      headerBg: 'bg-amber-50'
    }
  };

  const currentTheme = themeClasses[theme];

  return (
    <div className={`min-h-screen transition-all duration-300 ${currentTheme.bg} ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
      {/* Header */}
      <div className={`${currentTheme.headerBg} shadow-sm border-b ${currentTheme.border}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center space-x-3">
              <FileText className="h-7 w-7 text-blue-600" />
              <h1 className={`text-lg font-semibold ${currentTheme.text}`}>Advanced Notepad</h1>
            </div>
            
            <div className="flex items-center space-x-1">
              {/* Theme Toggle */}
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className={`p-2 rounded-lg ${currentTheme.text} hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors`}
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              {/* Additional Theme Options */}
              <button
                onClick={() => setTheme('sepia')}
                className={`p-2 rounded-lg ${currentTheme.text} hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${theme === 'sepia' ? 'bg-amber-100 text-amber-700' : ''}`}
                title="Sepia Theme"
              >
                <Palette className="h-4 w-4" />
              </button>

              {/* Find */}
              <button
                onClick={() => setShowFind(!showFind)}
                className={`p-2 rounded-lg ${currentTheme.text} hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors`}
                title="Find & Replace"
              >
                <Search className="h-4 w-4" />
              </button>

              {/* Settings */}
              <button
                onClick={() => setShowSettings(!showSettings)}
                className={`p-2 rounded-lg ${currentTheme.text} hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors`}
                title="Settings"
              >
                <Settings className="h-4 w-4" />
              </button>

              {/* Fullscreen */}
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className={`p-2 rounded-lg ${currentTheme.text} hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors`}
                title="Toggle Fullscreen"
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>

              {/* Upload */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className={`p-2 rounded-lg ${currentTheme.text} hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors`}
                title="Upload File"
              >
                <Upload className="h-4 w-4" />
              </button>

              {/* Download */}
              <button
                onClick={handleDownload}
                disabled={!currentTab?.content?.trim()}
                className={`p-2 rounded-lg ${currentTheme.text} hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors`}
                title="Download File"
              >
                <Download className="h-4 w-4" />
              </button>

              {/* Save */}
              <button
                onClick={saveContent}
                disabled={isAutoSaving}
                className="px-3 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg transition-colors"
                title="Save"
              >
                <Save className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center space-x-1 pb-2 overflow-x-auto">
            {tabs.map(tab => (
              <div
                key={tab.id}
                className={`flex items-center space-x-2 px-3 py-1 rounded-t-lg cursor-pointer transition-colors ${
                  tab.id === activeTab 
                    ? `${currentTheme.cardBg} ${currentTheme.border} border-b-0` 
                    : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className={`text-sm ${currentTheme.text} ${tab.isModified ? 'font-semibold' : ''}`}>
                  {tab.title}{tab.isModified ? ' •' : ''}
                </span>
                {tabs.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      closeTab(tab.id);
                    }}
                    className={`${currentTheme.text} hover:bg-red-100 hover:text-red-600 rounded p-0.5 transition-colors`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={createNewTab}
              className={`p-1 rounded ${currentTheme.text} hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors`}
              title="New Tab"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Find & Replace Panel */}
      {showFind && (
        <div className={`${currentTheme.cardBg} border-b ${currentTheme.border} p-4`}>
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  placeholder="Find..."
                  value={findText}
                  onChange={(e) => setFindText(e.target.value)}
                  className={`px-3 py-1 border ${currentTheme.border} rounded text-sm ${currentTheme.text} ${currentTheme.cardBg}`}
                  onKeyPress={(e) => e.key === 'Enter' && handleFind()}
                />
                <input
                  type="text"
                  placeholder="Replace..."
                  value={replaceText}
                  onChange={(e) => setReplaceText(e.target.value)}
                  className={`px-3 py-1 border ${currentTheme.border} rounded text-sm ${currentTheme.text} ${currentTheme.cardBg}`}
                />
                <button
                  onClick={handleFind}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors"
                >
                  Find
                </button>
                <button
                  onClick={handleReplace}
                  className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 transition-colors"
                >
                  Replace All
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Panel */}
      {showSettings && (
        <div className={`${currentTheme.cardBg} border-b ${currentTheme.border} p-4`}>
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className={`text-sm font-medium ${currentTheme.text}`}>Font Size</label>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setFontSize(Math.max(10, fontSize - 1))}
                    className={`p-1 rounded ${currentTheme.text} hover:bg-gray-100 dark:hover:bg-gray-700`}
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <span className={`text-sm ${currentTheme.text} min-w-[3rem] text-center`}>{fontSize}px</span>
                  <button
                    onClick={() => setFontSize(Math.min(24, fontSize + 1))}
                    className={`p-1 rounded ${currentTheme.text} hover:bg-gray-100 dark:hover:bg-gray-700`}
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className={`text-sm font-medium ${currentTheme.text}`}>Font Family</label>
                <select
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  className={`w-full px-3 py-1 border ${currentTheme.border} rounded text-sm ${currentTheme.text} ${currentTheme.cardBg}`}
                >
                  <option value="mono">Monospace</option>
                  <option value="sans">Sans Serif</option>
                  <option value="serif">Serif</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className={`text-sm font-medium ${currentTheme.text}`}>Options</label>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => setWordWrap(!wordWrap)}
                    className={`flex items-center space-x-1 px-2 py-1 rounded text-xs ${
                      wordWrap ? 'bg-blue-100 text-blue-700' : `${currentTheme.text} hover:bg-gray-100 dark:hover:bg-gray-700`
                    }`}
                  >
                    <AlignLeft className="h-3 w-3" />
                    <span>Wrap</span>
                  </button>
                  <button
                    onClick={() => setShowLineNumbers(!showLineNumbers)}
                    className={`flex items-center space-x-1 px-2 py-1 rounded text-xs ${
                      showLineNumbers ? 'bg-blue-100 text-blue-700' : `${currentTheme.text} hover:bg-gray-100 dark:hover:bg-gray-700`
                    }`}
                  >
                    <Hash className="h-3 w-3" />
                    <span>Lines</span>
                  </button>
                  <button
                    onClick={() => setShowStats(!showStats)}
                    className={`flex items-center space-x-1 px-2 py-1 rounded text-xs ${
                      showStats ? 'bg-blue-100 text-blue-700' : `${currentTheme.text} hover:bg-gray-100 dark:hover:bg-gray-700`
                    }`}
                  >
                    {showStats ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    <span>Stats</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className={`${currentTheme.cardBg} rounded-xl shadow-lg border ${currentTheme.border} overflow-hidden`}>
          {/* Toolbar */}
          <div className={`border-b ${currentTheme.border} p-3`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => insertText(new Date().toLocaleString())}
                  className={`flex items-center space-x-1 px-2 py-1 text-xs ${currentTheme.text} hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors`}
                  title="Insert Date/Time"
                >
                  <Clock className="h-3 w-3" />
                  <span>Date</span>
                </button>
                <button
                  onClick={copyToClipboard}
                  className={`flex items-center space-x-1 px-2 py-1 text-xs ${currentTheme.text} hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors`}
                  title="Copy Selected Text"
                >
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </button>
                <button
                  onClick={handleClear}
                  className={`flex items-center space-x-1 px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded transition-colors`}
                  title="Clear All"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Clear</span>
                </button>
              </div>

              <div className="flex items-center space-x-2">
                {isAutoSaving && (
                  <div className="flex items-center space-x-1 text-blue-600">
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                    <span className="text-xs font-medium">Saving...</span>
                  </div>
                )}
                {currentTab?.lastSaved && !isAutoSaving && (
                  <span className={`text-xs ${currentTheme.text} opacity-60`}>
                    Saved: {currentTab.lastSaved}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Editor Area */}
          <div className="flex">
            {/* Line Numbers */}
            {showLineNumbers && (
              <div className={`${currentTheme.cardBg} border-r ${currentTheme.border} py-4 px-2 text-right min-w-[3rem]`}>
                {getLineNumbers()}
              </div>
            )}

            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={currentTab?.content || ''}
              onChange={(e) => updateTabContent(e.target.value)}
              placeholder="Start typing your notes here..."
              className={`flex-1 h-[600px] p-4 ${currentTheme.text} placeholder-gray-500 border-none resize-none focus:outline-none focus:ring-0 leading-relaxed ${getFontFamilyClass()} ${currentTheme.cardBg}`}
              style={{ 
                fontSize: `${fontSize}px`,
                whiteSpace: wordWrap ? 'pre-wrap' : 'pre',
                overflowWrap: wordWrap ? 'break-word' : 'normal'
              }}
            />
          </div>

          {/* Status Bar */}
          {showStats && (
            <div className={`bg-gray-50 dark:bg-gray-700 border-t ${currentTheme.border} px-4 py-2`}>
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-4">
                  <span className={`flex items-center space-x-1 ${currentTheme.text}`}>
                    <BookOpen className="h-3 w-3" />
                    <span className="font-medium">Words:</span>
                    <span className="text-blue-600 font-semibold">{stats.words.toLocaleString()}</span>
                  </span>
                  <span className={`flex items-center space-x-1 ${currentTheme.text}`}>
                    <Type className="h-3 w-3" />
                    <span className="font-medium">Chars:</span>
                    <span className="text-green-600 font-semibold">{stats.chars.toLocaleString()}</span>
                  </span>
                  <span className={`flex items-center space-x-1 ${currentTheme.text}`}>
                    <Hash className="h-3 w-3" />
                    <span className="font-medium">Lines:</span>
                    <span className="text-purple-600 font-semibold">{stats.lines.toLocaleString()}</span>
                  </span>
                  <span className={`flex items-center space-x-1 ${currentTheme.text}`}>
                    <CornerDownLeft className="h-3 w-3" />
                    <span className="font-medium">Paragraphs:</span>
                    <span className="text-orange-600 font-semibold">{stats.paragraphs.toLocaleString()}</span>
                  </span>
                </div>
                
                <div className={`text-xs ${currentTheme.text} opacity-60`}>
                  {currentTab?.title} • {theme} theme • {fontSize}px
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt"
        onChange={handleUpload}
        className="hidden"
      />
    </div>
  );
}

export default App;