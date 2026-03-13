import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StudentLayout } from '@/components/layouts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { logout } from '@/store/slices/authSlice';
import { KeyRound, Mail, Lock, Shield, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '@/utils/api';

const StudentChangePassword = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  
  // Step 1: Request OTP
  const [step, setStep] = useState<'request' | 'verify'>('request');
  const [isRequestingOTP, setIsRequestingOTP] = useState(false);
  
  // Step 2: Verify OTP and change password
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChanging, setIsChanging] = useState(false);
  
  // Cooldown state
  const [cooldownMessage, setCooldownMessage] = useState<string | null>(null);
  const [isInCooldown, setIsInCooldown] = useState(false);
  
  // Password strength
  const [passwordStrength, setPasswordStrength] = useState<'weak' | 'medium' | 'strong'>('weak');

  const checkPasswordStrength = (password: string) => {
    if (password.length < 6) {
      setPasswordStrength('weak');
    } else if (password.length < 10 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      setPasswordStrength('medium');
    } else {
      setPasswordStrength('strong');
    }
  };

  const handleRequestOTP = async () => {
    setIsRequestingOTP(true);
    setCooldownMessage(null);
    setIsInCooldown(false);
    
    try {
      const response: any = await api.post('/auth/request-password-change-otp');
      
      if (response.success) {
        toast({
          title: 'OTP Sent!',
          description: 'A 6-digit verification code has been sent to your email.',
        });
        setStep('verify');
      } else {
        toast({
          title: 'Error',
          description: response.message || 'Failed to send OTP',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to send OTP';
      
      // Check if it's a cooldown error
      if (errorMessage.includes('24 hours') || errorMessage.includes('wait')) {
        setCooldownMessage(errorMessage);
        setIsInCooldown(true);
        // Don't show toast for cooldown - only show the alert message
      } else {
        // Show toast only for non-cooldown errors
        toast({
          title: 'Error',
          description: errorMessage,
          variant: 'destructive',
        });
      }
    } finally {
      setIsRequestingOTP(false);
    }
  };

  const handleChangePassword = async () => {
    // Validation
    if (!otp || otp.length !== 6) {
      toast({
        title: 'Invalid OTP',
        description: 'Please enter a valid 6-digit code',
        variant: 'destructive',
      });
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      toast({
        title: 'Invalid Password',
        description: 'Password must be at least 6 characters long',
        variant: 'destructive',
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: 'Password Mismatch',
        description: 'New password and confirmation do not match',
        variant: 'destructive',
      });
      return;
    }

    setIsChanging(true);
    try {
      const response: any = await api.post('/auth/verify-otp-change-password', {
        otp,
        newPassword,
      });

      if (response.success) {
        toast({
          title: 'Success!',
          description: 'Your password has been changed successfully. You will be redirected to login.',
        });
        
        // Clear all tokens and logout
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        dispatch(logout());
        
        // Redirect to login after 2 seconds
        setTimeout(() => {
          navigate('/login', { replace: true });
        }, 2000);
      } else {
        toast({
          title: 'Error',
          description: response.message || 'Failed to change password',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to change password',
        variant: 'destructive',
      });
    } finally {
      setIsChanging(false);
    }
  };

  const getStrengthColor = () => {
    switch (passwordStrength) {
      case 'weak':
        return 'bg-red-500';
      case 'medium':
        return 'bg-yellow-500';
      case 'strong':
        return 'bg-green-500';
    }
  };

  const getStrengthWidth = () => {
    switch (passwordStrength) {
      case 'weak':
        return 'w-1/3';
      case 'medium':
        return 'w-2/3';
      case 'strong':
        return 'w-full';
    }
  };

  return (
    <StudentLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <KeyRound className="w-7 h-7" />
            Change Password
          </h1>
          <p className="text-muted-foreground mt-1">
            Secure your account by changing your password
          </p>
        </div>

        {/* Cooldown Warning Alert */}
        {isInCooldown && cooldownMessage && (
          <Alert className="border-amber-500 bg-amber-50 dark:bg-amber-950/30">
            <AlertCircle className="h-5 w-5 text-amber-600" />
            <AlertDescription className="text-amber-800 dark:text-amber-200 font-medium">
              {cooldownMessage}
            </AlertDescription>
          </Alert>
        )}

        {step === 'request' ? (
          /* Step 1: Request OTP */
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Step 1: Request Verification Code
              </CardTitle>
              <CardDescription>
                We'll send a 6-digit verification code to your registered email address
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-900 dark:text-blue-100">
                      Security Verification Required
                    </p>
                    <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                      To protect your account, we'll send a verification code to your email. 
                      This code is valid for 10 minutes and you have 3 attempts to enter it correctly.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
                  <Mail className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Verification code will be sent to:</p>
                    <p className="font-medium">Your registered email address</p>
                  </div>
                </div>

                <Button 
                  onClick={handleRequestOTP} 
                  disabled={isRequestingOTP || isInCooldown}
                  className="w-full gap-2"
                  size="lg"
                >
                  {isRequestingOTP ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Sending OTP...
                    </>
                  ) : (
                    <>
                      <Mail className="w-4 h-4" />
                      Send Verification Code
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* Step 2: Verify OTP and Change Password */
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="w-5 h-5" />
                Step 2: Verify Code & Set New Password
              </CardTitle>
              <CardDescription>
                Enter the 6-digit code sent to your email and your new password
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-900 dark:text-green-100">
                      OTP Sent Successfully!
                    </p>
                    <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                      Check your email inbox for the 6-digit verification code. It's valid for 10 minutes.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {/* OTP Input */}
                <div className="space-y-2">
                  <Label htmlFor="otp" className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Verification Code
                  </Label>
                  <Input
                    id="otp"
                    type="text"
                    placeholder="Enter 6-digit code"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    maxLength={6}
                    className="text-center text-2xl tracking-widest font-mono"
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter the code sent to your email
                  </p>
                </div>

                {/* New Password Input */}
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    New Password
                  </Label>
                  <Input
                    id="newPassword"
                    type="password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      checkPasswordStrength(e.target.value);
                    }}
                  />
                  {newPassword && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Password strength:</span>
                        <span className={`font-medium ${
                          passwordStrength === 'weak' ? 'text-red-600' :
                          passwordStrength === 'medium' ? 'text-yellow-600' :
                          'text-green-600'
                        }`}>
                          {passwordStrength.charAt(0).toUpperCase() + passwordStrength.slice(1)}
                        </span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className={`h-full transition-all ${getStrengthColor()} ${getStrengthWidth()}`} />
                      </div>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Use at least 6 characters, including uppercase, numbers
                  </p>
                </div>

                {/* Confirm Password Input */}
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    Confirm New Password
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  {confirmPassword && (
                    <p className={`text-xs ${
                      newPassword === confirmPassword ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {newPassword === confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
                    </p>
                  )}
                </div>

                <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-yellow-600 shrink-0 mt-0.5" />
                    <p className="text-xs text-yellow-800 dark:text-yellow-200">
                      <strong>Note:</strong> You have 3 attempts to enter the correct verification code. 
                      After 3 failed attempts, you'll need to request a new code.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setStep('request');
                      setOtp('');
                      setNewPassword('');
                      setConfirmPassword('');
                    }}
                    className="flex-1"
                  >
                    Back
                  </Button>
                  <Button 
                    onClick={handleChangePassword} 
                    disabled={isChanging || !otp || !newPassword || !confirmPassword}
                    className="flex-1 gap-2"
                  >
                    {isChanging ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Changing...
                      </>
                    ) : (
                      <>
                        <KeyRound className="w-4 h-4" />
                        Change Password
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Security Tips */}
        <Card className="border-0 shadow-lg bg-blue-50 dark:bg-blue-950/20">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-600" />
              Password Security Tips
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                <span>Use a mix of uppercase, lowercase, numbers, and special characters</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                <span>Make your password at least 10 characters long</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                <span>Don't use personal information (name, birthdate, etc.)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                <span>Never share your password with anyone</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                <span>Change your password regularly</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
};

export default StudentChangePassword;
