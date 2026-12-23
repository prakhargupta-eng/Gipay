import React from 'react';
import Svg, { Path, Rect, Circle, Line } from 'react-native-svg';

interface IconProps {
  size?: number;
  color?: string;
}

export const RecurringLoopIcon: React.FC<IconProps> = ({ size = 20, color = '#6C5DD3' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4 12C4 7.58172 7.58172 4 12 4C15.3411 4 18.1966 6.04689 19.3871 8.94805M20 12C20 16.4183 16.4183 20 12 20C8.65886 20 5.80336 17.9531 4.61288 15.052"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
    />
    <Path
      d="M20 5V9H16M4 19V15H8"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const CalendarIcon: React.FC<IconProps> = ({ size = 18, color = '#6C5DD3' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect
      x="3"
      y="4"
      width="18"
      height="17"
      rx="4"
      stroke={color}
      strokeWidth={2}
    />
    <Path
      d="M3 9H21"
      stroke={color}
      strokeWidth={2}
    />
    <Path
      d="M8 2V5M16 2V5"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
    <Circle cx="8" cy="13" r="1" fill={color} />
    <Circle cx="12" cy="13" r="1" fill={color} />
    <Circle cx="16" cy="13" r="1" fill={color} />
    <Circle cx="8" cy="16.5" r="1" fill={color} />
    <Circle cx="12" cy="16.5" r="1" fill={color} />
  </Svg>
);

export const FrequencyIcon: React.FC<IconProps> = ({ size = 18, color = '#6C5DD3' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 12C21 16.9706 16.9706 21 12 21C8.68547 21 5.79727 19.2078 4.25684 16.5385M3 12C3 7.02944 7.02944 3 12 3C15.3145 3 18.2027 4.79218 19.7432 7.46154"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
    <Path
      d="M21 4V8H17M3 20V16H7"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const ClockIcon: React.FC<IconProps> = ({ size = 18, color = '#6C5DD3' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={2} />
    <Path
      d="M12 7V12L15.5 14"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const PauseIcon: React.FC<IconProps> = ({ size = 18, color = '#3B82F6' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="6" y="5" width="3.5" height="14" rx="1.75" fill={color} />
    <Rect x="14.5" y="5" width="3.5" height="14" rx="1.75" fill={color} />
  </Svg>
);

export const PlayIcon: React.FC<IconProps> = ({ size = 18, color = '#10C71A' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M7 5.5C7 4.71714 7.86178 4.23725 8.52845 4.64687L18.2831 10.6469C18.9118 11.0332 18.9118 11.9668 18.2831 12.3531L8.52845 18.3531C7.86178 18.7628 7 18.2829 7 17.5V5.5Z"
      fill={color}
    />
  </Svg>
);

export const StopSquareIcon: React.FC<IconProps> = ({ size = 18, color = '#EB5757' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="5" y="5" width="14" height="14" rx="3.5" fill={color} />
  </Svg>
);

export const PencilIcon: React.FC<IconProps> = ({ size = 18, color = '#4B5563' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M15.2322 5.23223L18.7678 8.76777M16.7322 3.73223C17.7085 2.75592 19.2915 2.75592 20.2678 3.73223C21.2441 4.70854 21.2441 6.29146 20.2678 7.26777L6.5 21.0355H2.96447V17.5L16.7322 3.73223Z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const ChevronRightIcon: React.FC<IconProps> = ({ size = 18, color = '#6B7280' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 5L16 12L9 19"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const CloseCrossIcon: React.FC<IconProps> = ({ size = 20, color = '#111827' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6 6L18 18M18 6L6 18"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);
