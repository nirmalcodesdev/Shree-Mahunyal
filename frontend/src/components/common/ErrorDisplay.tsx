import { AlertCircle, RefreshCw, Wifi, Lock, Server, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface ErrorDisplayProps {
  error: string;
  onRetry?: () => void;
  title?: string;
}

export const ErrorDisplay = ({ error, onRetry, title = 'Something went wrong' }: ErrorDisplayProps) => {
  // Determine icon and color based on error type
  const getErrorDetails = (error: string) => {
    if (error.toLowerCase().includes('too many requests')) {
      return {
        icon: AlertCircle,
        color: 'text-orange-600',
        bgColor: 'bg-orange-50 dark:bg-orange-950/20',
        borderColor: 'border-orange-200',
        title: 'Too Many Requests',
        suggestion: 'Please wait a moment before trying again.',
      };
    }
    
    if (error.toLowerCase().includes('session expired') || error.toLowerCase().includes('unauthorized')) {
      return {
        icon: Lock,
        color: 'text-red-600',
        bgColor: 'bg-red-50 dark:bg-red-950/20',
        borderColor: 'border-red-200',
        title: 'Session Expired',
        suggestion: 'Please login again to continue.',
      };
    }
    
    if (error.toLowerCase().includes('no internet') || error.toLowerCase().includes('network')) {
      return {
        icon: Wifi,
        color: 'text-blue-600',
        bgColor: 'bg-blue-50 dark:bg-blue-950/20',
        borderColor: 'border-blue-200',
        title: 'Connection Problem',
        suggestion: 'Check your internet connection and try again.',
      };
    }
    
    if (error.toLowerCase().includes('server error') || error.toLowerCase().includes('500')) {
      return {
        icon: Server,
        color: 'text-purple-600',
        bgColor: 'bg-purple-50 dark:bg-purple-950/20',
        borderColor: 'border-purple-200',
        title: 'Server Error',
        suggestion: 'The server is experiencing issues. Please try again later.',
      };
    }
    
    if (error.toLowerCase().includes('not found') || error.toLowerCase().includes('404')) {
      return {
        icon: XCircle,
        color: 'text-gray-600',
        bgColor: 'bg-gray-50 dark:bg-gray-950/20',
        borderColor: 'border-gray-200',
        title: 'Data Not Found',
        suggestion: 'The requested data could not be found.',
      };
    }
    
    // Default error
    return {
      icon: AlertCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-50 dark:bg-red-950/20',
      borderColor: 'border-red-200',
      title: 'Error',
      suggestion: 'Please try again or contact support if the problem persists.',
    };
  };

  const details = getErrorDetails(error);
  const Icon = details.icon;

  return (
    <Card className={`border-0 shadow-lg ${details.bgColor} ${details.borderColor} border`}>
      <CardContent className="p-8">
        <div className="flex flex-col items-center text-center space-y-4">
          {/* Icon */}
          <div className={`w-16 h-16 rounded-full ${details.bgColor} flex items-center justify-center`}>
            <Icon className={`w-8 h-8 ${details.color}`} />
          </div>

          {/* Title */}
          <div>
            <h3 className={`text-xl font-bold ${details.color} mb-2`}>
              {details.title}
            </h3>
            <p className="text-muted-foreground">{error}</p>
          </div>

          {/* Suggestion */}
          <p className="text-sm text-muted-foreground max-w-md">
            {details.suggestion}
          </p>

          {/* Actions */}
          <div className="flex gap-3 mt-4">
            {onRetry && (
              <Button onClick={onRetry} className="gap-2">
                <RefreshCw className="w-4 h-4" />
                Try Again
              </Button>
            )}
            
            {error.toLowerCase().includes('session expired') && (
              <Button onClick={() => window.location.href = '/login'} variant="outline">
                Go to Login
              </Button>
            )}
            
            {error.toLowerCase().includes('contact') && (
              <Button variant="outline" onClick={() => window.location.href = '/contact'}>
                Contact Support
              </Button>
            )}
          </div>

          {/* Help Text */}
          {error.toLowerCase().includes('too many requests') && (
            <div className="mt-6 p-4 bg-white dark:bg-gray-900 rounded-lg border max-w-md">
              <p className="text-xs text-muted-foreground">
                <strong>Why am I seeing this?</strong><br />
                To protect the server, we limit how many requests can be made in a short time. 
                Please wait 1-2 minutes before refreshing.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
