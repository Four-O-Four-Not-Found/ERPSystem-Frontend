import React from 'react';
import { useDeviceType } from '../../../core/hooks/useDeviceType';
import DeviceLockScreen from './DeviceLockScreen';

interface DeviceGuardProps {
  children: React.ReactNode;
  allowed: 'desktop' | 'mobile' | 'any';
}

const DeviceGuard: React.FC<DeviceGuardProps> = ({ children, allowed }) => {
  const { isDesktop, deviceType } = useDeviceType();

  if (allowed === 'desktop' && !isDesktop) {
    return <DeviceLockScreen requiredDevice="desktop" currentDevice={deviceType} />;
  }

  if (allowed === 'mobile' && isDesktop) {
    return <DeviceLockScreen requiredDevice="mobile" currentDevice={deviceType} />;
  }

  return <>{children}</>;
};

export default DeviceGuard;
