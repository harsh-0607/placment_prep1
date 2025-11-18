class VoiceCommands {
  constructor() {
    this.isListening = false;
    this.initVoiceRecognition();
  }
  
  initVoiceRecognition() {
    if (annyang) {
      // Add global commands that work across all pages
      const commands = {
        'hey leetcrack': () => this.activateAssistant(),
        'find *topic problems': (topic) => {
          window.location.href = `chatbot.html?query=find ${topic} problems`;
        },
        'explain *concept': (concept) => {
          window.location.href = `chatbot.html?query=explain ${concept}`;
        },
        'go to *page': (page) => this.navigateTo(page),
        'show dashboard': () => window.location.href = 'dashboard.html',
        'show companies': () => window.location.href = 'companies.html',
        'show roadmap': () => window.location.href = 'roadmap.html'
      };
      
      annyang.addCommands(commands);
      
      // Start listening for the wake word
      annyang.start({ autoRestart: true, continuous: false });
    }
  }
  
  activateAssistant() {
    // Create a visual indicator that the assistant is listening
    const indicator = document.createElement('div');
    indicator.style.position = 'fixed';
    indicator.style.bottom = '90px';
    indicator.style.right = '20px';
    indicator.style.backgroundColor = 'rgba(128, 0, 0, 0.8)';
    indicator.style.color = 'white';
    indicator.style.padding = '10px 20px';
    indicator.style.borderRadius = '20px';
    indicator.style.zIndex = '1001';
    indicator.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.2)';
    indicator.textContent = 'Listening...';
    
    document.body.appendChild(indicator);
    
    // Use speech synthesis to acknowledge
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance('How can I help you?');
      window.speechSynthesis.speak(utterance);
    }
    
    // Remove the indicator after 5 seconds
    setTimeout(() => {
      document.body.removeChild(indicator);
    }, 5000);
  }
  
  navigateTo(page) {
    const pageMap = {
      'home': 'index.html',
      'dashboard': 'dashboard.html',
      'companies': 'companies.html',
      'roadmap': 'roadmap.html',
      'assistant': 'chatbot.html',
      'topics': 'topics.html'
    };
    
    const destination = pageMap[page.toLowerCase()];
    if (destination) {
      window.location.href = destination;
    }
  }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new VoiceCommands();
});