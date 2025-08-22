// Suppress hydration warnings caused by browser extensions
// These warnings are harmless and caused by extensions like Grammarly, LastPass, etc.

if (typeof window !== 'undefined') {
  // Suppress specific extension-related hydration warnings
  const originalError = console.error;
  console.error = (...args) => {
    const message = args[0];
    
    // Skip browser extension warnings
    if (
      typeof message === 'string' && (
        message.includes('Extra attributes from the server') ||
        message.includes('data-new-gr-c-s-check-loaded') ||
        message.includes('data-gr-ext-installed') ||
        message.includes('data-extension-') ||
        message.includes('Grammarly') ||
        message.includes('LastPass') ||
        message.includes('1Password') ||
        message.includes('AdBlock')
      )
    ) {
      return; // Suppress these warnings
    }
    
    // Let through actual errors
    originalError.apply(console, args);
  };
}
