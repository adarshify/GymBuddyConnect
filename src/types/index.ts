// User types
export interface User {
    id: string;
    email: string;
    username: string;
    displayName?: string;
    avatar?: string;
    fitnessGoal?: string;
    sessionsAttended: number;
    createdAt: Date;
  }
  
  export interface AuthResponse {
    user: User;
    token: string;
    refreshToken: string;
  }
  
  // Room types
  export interface Room {
    id: string;
    code: string;
    hostId: string;
    users: User[];
    currentTrack?: MusicTrack;
    isPlaying: boolean;
    createdAt: Date;
  }
  
  export interface MusicTrack {
    id: string;
    title: string;
    artist: string;
    duration: number;
    url: string;
    albumArt?: string;
  }
  
  // Voice chat types
  export interface VoicePeer {
    peerId: string;
    userId: string;
    isSpeaking: boolean;
  }
  
  // Form types
  export interface LoginFormData {
    email: string;
    password: string;
  }
  
  export interface RegisterFormData {
    email: string;
    username: string;
    password: string;
    confirmPassword: string;
    displayName?: string;
  }