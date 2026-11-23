export function calculateExpiry(planType: string): Date {
    const now = new Date()
    
    switch (planType) {
      case 'ONE_TIME':
        // Valid for 24 hours OR untill used (handled in actions.ts)
        return new Date(now.getTime() + 24 * 60 * 60 * 1000) 
        
      case 'DAILY':
        // Exact 24 Hours
        return new Date(now.getTime() + 24 * 60 * 60 * 1000)
        
      case 'WEEKLY':
        // Exact 7 Days
        return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
        
      case 'MONTHLY':
        // Exact 28 Days (as requested)
        return new Date(now.getTime() + 28 * 24 * 60 * 60 * 1000)
        
      default:
        return now // No time added
    }
  }