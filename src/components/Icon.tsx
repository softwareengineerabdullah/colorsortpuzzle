// Icon.tsx — Explicit lucide-react imports (v1+ uyumlu, WKWebView güvenli)
// import * as LucideIcons YERİNE her ikon ayrı ayrı import ediliyor.
import React from 'react';
import {
    AlarmClock, ArrowLeft, ArrowRight, ArrowUp,
    Award, BarChart, Bell, Brain, Bug,
    Calendar, CalendarCheck, CalendarDays,
    Check, CheckCircle2,
    ChevronDown, ChevronLeft, ChevronRight,
    Coins, Crown,
    Dices, Dna, Droplet,
    FastForward, Flame, FlaskConical,
    Gamepad2,
    Gem, Gift,
    Heart, HelpCircle, Hourglass,
    Layers, Leaf, Lightbulb, Loader2, Lock,
    Mailbox, MapPin, Medal, Menu, MonitorPlay, Music,
    Package, Palette, PartyPopper, Play, Pointer,
    RotateCcw, ScrollText, Settings, Shield, ShoppingCart,
    Skull, Sparkles, Star,
    Target, Timer, Trophy,
    Undo2,
    Video,
    Zap,
} from 'lucide-react';
import type { LucideProps } from 'lucide-react';

// Kullanılan tüm ikonların explicit map'i
const ICON_MAP = {
    AlarmClock,    ArrowLeft,     ArrowRight,    ArrowUp,
    Award,         BarChart,      Bell,          Brain,         Bug,
    Calendar,      CalendarCheck, CalendarDays,
    Check,         CheckCircle2,
    ChevronDown,   ChevronLeft,   ChevronRight,
    Coins,         Crown,
    Dices,         Dna,           Droplet,
    FastForward,   Flame,         FlaskConical,
    Gamepad2,
    Gem,           Gift,
    Heart,         HelpCircle,    Hourglass,
    Layers,        Leaf,          Lightbulb,     Loader2,  Lock,
    Mailbox,       MapPin,        Medal,         Menu,     MonitorPlay, Music,
    Package,       Palette,       PartyPopper,   Play,     Pointer,
    RotateCcw,     ScrollText,    Settings,      Shield,   ShoppingCart,
    Skull,         Sparkles,      Star,
    Target,        Timer,         Trophy,
    Undo2,
    Video,
    Zap,
} as const;

export type IconName = keyof typeof ICON_MAP;

interface IconProps extends Omit<LucideProps, 'ref'> {
    name: IconName;
    size?: number | string;
    color?: string;
    glow?: boolean;
    className?: string;
}

export const Icon: React.FC<IconProps> = ({
    name,
    size = 24,
    color = 'currentColor',
    glow = false,
    className = '',
    ...props
}) => {
    const LucideIcon = ICON_MAP[name] as React.FC<LucideProps>;

    if (!LucideIcon) {
        console.warn(`Icon "${name}" bulunamadı.`);
        return null;
    }

    const baseStyle: React.CSSProperties = glow ? {
        filter: `drop-shadow(0 0 6px ${color}) drop-shadow(0 0 12px ${color})`,
        opacity: 0.95,
    } : {};

    return (
        <LucideIcon
            color={color}
            size={size}
            className={`icon-transition ${className}`}
            style={{ ...baseStyle, ...props.style }}
            strokeWidth={2.5}
            {...props}
        />
    );
};
