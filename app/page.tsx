'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import {
  FiCompass,
  FiHeart,
  FiMessageCircle,
  FiUser,
  FiX,
  FiStar,
  FiZap,
  FiArrowLeft,
  FiCheck,
  FiBell,
  FiVideo,
  FiSend,
  FiCamera,
  FiPlus,
  FiShield,
  FiSettings,
  FiEdit3,
  FiMapPin,
  FiLoader,
} from 'react-icons/fi'
import { HiSparkles } from 'react-icons/hi'

// ============================================================
// CONSTANTS
// ============================================================

const MATCH_COMPATIBILITY_AGENT_ID = '6998d054344803d1bba895b2'
const ICEBREAKER_COACH_AGENT_ID = '6998d0547349d43f05d380fd'

const THEME_VARS = {
  '--background': '30 40% 98%',
  '--foreground': '20 40% 10%',
  '--card': '30 40% 96%',
  '--card-foreground': '20 40% 10%',
  '--primary': '24 95% 53%',
  '--primary-foreground': '30 40% 98%',
  '--secondary': '30 35% 92%',
  '--secondary-foreground': '20 40% 10%',
  '--accent': '12 80% 50%',
  '--accent-foreground': '30 40% 98%',
  '--muted': '30 30% 90%',
  '--muted-foreground': '20 25% 45%',
  '--border': '30 35% 88%',
  '--ring': '24 95% 53%',
  '--destructive': '0 84% 60%',
  '--radius': '0.875rem',
} as React.CSSProperties

const ALL_INTERESTS = [
  'Music', 'Sports', 'Travel', 'Cooking', 'Photography', 'Hiking',
  'Reading', 'Gaming', 'Art', 'Movies', 'Yoga', 'Dancing',
  'Coffee', 'Wine', 'Dogs', 'Cats', 'Fitness', 'Tech', 'Fashion', 'Nature',
]

const PROFILE_GRADIENTS = [
  'linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
  'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)',
  'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)',
  'linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
]

interface Profile {
  id: number
  name: string
  age: number
  bio: string
  interests: string[]
  distance: number
  verified: boolean
}

interface MatchProfile extends Profile {
  lastMessage: string
  timestamp: string
  unread: number
}

interface ChatMessage {
  id: string
  text: string
  sender: 'me' | 'them'
  time: string
}

interface Suggestion {
  text: string
  type: string
}

interface CompatibilityData {
  insight: string
  score: number
}

const MOCK_PROFILES: Profile[] = [
  { id: 1, name: 'Sarah', age: 26, bio: 'Adventure seeker and coffee enthusiast. Love getting lost in new cities and finding the best local spots. Always up for a spontaneous road trip.', interests: ['Hiking', 'Photography', 'Coffee', 'Travel'], distance: 3, verified: true },
  { id: 2, name: 'Jordan', age: 29, bio: 'Tech nerd by day, chef by night. Building apps and building flavors. Looking for someone to taste-test my experiments.', interests: ['Tech', 'Cooking', 'Gaming', 'Movies'], distance: 7, verified: true },
  { id: 3, name: 'Maya', age: 25, bio: 'Yoga instructor who lives for indie music and sunset painting sessions. Believe in good vibes and great conversations.', interests: ['Yoga', 'Music', 'Art', 'Nature'], distance: 2, verified: false },
  { id: 4, name: 'Chris', age: 31, bio: 'Dog dad and weekend hiker. My golden retriever is my best wingman. Looking for someone who loves the outdoors as much as we do.', interests: ['Dogs', 'Hiking', 'Fitness', 'Photography'], distance: 5, verified: true },
  { id: 5, name: 'Emma', age: 27, bio: 'Bookworm with a passion for travel. Currently reading my way through every continent. Wine recommendations always welcome.', interests: ['Reading', 'Travel', 'Wine', 'Art'], distance: 8, verified: true },
  { id: 6, name: 'Liam', age: 30, bio: 'Musician and aspiring chef. Play guitar on weekends and experiment with fusion cuisine. Life is better with rhythm and flavor.', interests: ['Music', 'Cooking', 'Coffee', 'Dancing'], distance: 4, verified: true },
  { id: 7, name: 'Ava', age: 24, bio: 'Fashion lover and cat mom. My three cats approve all my dates. Into vintage shopping and arthouse cinema.', interests: ['Fashion', 'Cats', 'Movies', 'Coffee'], distance: 6, verified: false },
  { id: 8, name: 'Noah', age: 28, bio: 'Sports fanatic and nature lover. Weekdays in the gym, weekends on the trail. Looking for my adventure partner.', interests: ['Sports', 'Nature', 'Fitness', 'Gaming'], distance: 9, verified: true },
]

const SAMPLE_MESSAGES: Record<number, ChatMessage[]> = {
  1: [
    { id: 'm1', text: 'Hey! I saw you love hiking too. Have you been to any good trails recently?', sender: 'them', time: '10:32 AM' },
    { id: 'm2', text: 'Yes! I just did the Sunset Ridge trail last weekend. The views were incredible.', sender: 'me', time: '10:35 AM' },
    { id: 'm3', text: 'That sounds amazing! I have been wanting to try that one. Maybe we could go together sometime?', sender: 'them', time: '10:36 AM' },
  ],
  2: [
    { id: 'm4', text: 'That hiking trail looks amazing! Have you tried the one near Cedar Lake?', sender: 'them', time: '9:15 AM' },
    { id: 'm5', text: 'Not yet but it is on my list! I heard the fall colors there are stunning.', sender: 'me', time: '9:20 AM' },
  ],
  5: [
    { id: 'm6', text: 'Hi there! What book are you reading right now?', sender: 'them', time: 'Yesterday' },
  ],
}

// ============================================================
// ERROR BOUNDARY
// ============================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// HELPER: Markdown renderer
// ============================================================

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ============================================================
// ONBOARDING SCREEN
// ============================================================

function OnboardingScreen({
  onComplete,
}: {
  onComplete: (userData: {
    name: string
    age: number
    bio: string
    interests: string[]
    ageRange: number[]
    distance: number
    genderPref: string
  }) => void
}) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [age, setAge] = useState(25)
  const [bio, setBio] = useState('')
  const [selectedInterests, setSelectedInterests] = useState<string[]>([])
  const [ageRange, setAgeRange] = useState<number[]>([21, 35])
  const [distancePref, setDistancePref] = useState(25)
  const [genderPref, setGenderPref] = useState('everyone')
  const [photoSlots, setPhotoSlots] = useState<boolean[]>([false, false, false, false, false, false])

  const totalSteps = 5

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    )
  }

  const togglePhoto = (index: number) => {
    setPhotoSlots((prev) => {
      const next = [...prev]
      next[index] = !next[index]
      return next
    })
  }

  const canProceed = () => {
    if (step === 0) return photoSlots.filter(Boolean).length >= 1
    if (step === 1) return name.trim().length > 0 && bio.trim().length > 0
    if (step === 2) return selectedInterests.length >= 3
    return true
  }

  const handleFinish = () => {
    onComplete({
      name: name || 'Alex',
      age,
      bio,
      interests: selectedInterests,
      ageRange,
      distance: distancePref,
      genderPref,
    })
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'linear-gradient(135deg, hsl(30 50% 97%) 0%, hsl(20 45% 95%) 35%, hsl(40 40% 96%) 70%, hsl(15 35% 97%) 100%)' }}>
      {/* Header */}
      <div className="px-6 pt-12 pb-4">
        <h1 className="font-serif text-3xl font-bold" style={{ color: 'hsl(24 95% 53%)' }}>FlameMatch</h1>
        <p className="text-sm mt-1" style={{ color: 'hsl(20 25% 45%)' }}>Create your profile</p>
      </div>

      {/* Progress */}
      <div className="px-6 mb-6">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-medium" style={{ color: 'hsl(20 25% 45%)' }}>Step {step + 1} of {totalSteps}</span>
        </div>
        <Progress value={((step + 1) / totalSteps) * 100} className="h-2" />
      </div>

      {/* Content */}
      <div className="flex-1 px-6 pb-24 overflow-y-auto">
        {step === 0 && (
          <div>
            <h2 className="text-xl font-semibold mb-1" style={{ color: 'hsl(20 40% 10%)' }}>Add your photos</h2>
            <p className="text-sm mb-6" style={{ color: 'hsl(20 25% 45%)' }}>Add at least 1 photo to get started</p>
            <div className="grid grid-cols-3 gap-3">
              {photoSlots.map((filled, i) => (
                <button
                  key={i}
                  onClick={() => togglePhoto(i)}
                  className="aspect-[3/4] rounded-2xl flex items-center justify-center transition-all duration-200"
                  style={{
                    background: filled
                      ? PROFILE_GRADIENTS[i % PROFILE_GRADIENTS.length]
                      : 'hsl(30 30% 90%)',
                    border: filled ? 'none' : '2px dashed hsl(30 35% 80%)',
                  }}
                >
                  {filled ? (
                    <FiCheck className="text-white" size={24} />
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <FiPlus size={20} style={{ color: 'hsl(20 25% 45%)' }} />
                      {i === 0 && <span className="text-[10px]" style={{ color: 'hsl(20 25% 45%)' }}>Main</span>}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold" style={{ color: 'hsl(20 40% 10%)' }}>About you</h2>
            <div>
              <Label htmlFor="name" className="text-sm font-medium mb-2 block" style={{ color: 'hsl(20 40% 10%)' }}>Your name</Label>
              <Input
                id="name"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl"
                style={{ background: 'hsl(30 40% 96%)', borderColor: 'hsl(30 35% 88%)' }}
              />
            </div>
            <div>
              <Label className="text-sm font-medium mb-2 block" style={{ color: 'hsl(20 40% 10%)' }}>Age: {age}</Label>
              <Slider
                value={[age]}
                onValueChange={(v) => setAge(v[0])}
                min={18}
                max={65}
                step={1}
                className="mt-2"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <Label htmlFor="bio" className="text-sm font-medium" style={{ color: 'hsl(20 40% 10%)' }}>Bio</Label>
                <span className="text-xs" style={{ color: 'hsl(20 25% 45%)' }}>{bio.length}/500</span>
              </div>
              <Textarea
                id="bio"
                placeholder="Tell others about yourself..."
                value={bio}
                onChange={(e) => setBio(e.target.value.slice(0, 500))}
                rows={4}
                className="rounded-xl resize-none"
                style={{ background: 'hsl(30 40% 96%)', borderColor: 'hsl(30 35% 88%)' }}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-xl font-semibold mb-1" style={{ color: 'hsl(20 40% 10%)' }}>Your interests</h2>
            <p className="text-sm mb-6" style={{ color: 'hsl(20 25% 45%)' }}>Pick at least 3 that describe you</p>
            <div className="flex flex-wrap gap-2">
              {ALL_INTERESTS.map((interest) => {
                const selected = selectedInterests.includes(interest)
                return (
                  <button
                    key={interest}
                    onClick={() => toggleInterest(interest)}
                    className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-200"
                    style={{
                      background: selected ? 'hsl(24 95% 53%)' : 'rgba(255,255,255,0.75)',
                      color: selected ? 'hsl(30 40% 98%)' : 'hsl(20 40% 10%)',
                      border: selected ? '1px solid hsl(24 95% 53%)' : '1px solid hsl(30 35% 88%)',
                      backdropFilter: 'blur(16px)',
                    }}
                  >
                    {interest}
                  </button>
                )
              })}
            </div>
            <p className="text-xs mt-4" style={{ color: 'hsl(20 25% 45%)' }}>{selectedInterests.length} selected</p>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-8">
            <h2 className="text-xl font-semibold" style={{ color: 'hsl(20 40% 10%)' }}>Your preferences</h2>
            <div>
              <Label className="text-sm font-medium mb-3 block" style={{ color: 'hsl(20 40% 10%)' }}>Age range: {ageRange[0]} - {ageRange[1]}</Label>
              <Slider
                value={ageRange}
                onValueChange={(v) => setAgeRange(v)}
                min={18}
                max={65}
                step={1}
              />
            </div>
            <div>
              <Label className="text-sm font-medium mb-3 block" style={{ color: 'hsl(20 40% 10%)' }}>Max distance: {distancePref} miles</Label>
              <Slider
                value={[distancePref]}
                onValueChange={(v) => setDistancePref(v[0])}
                min={1}
                max={100}
                step={1}
              />
            </div>
            <div>
              <Label className="text-sm font-medium mb-3 block" style={{ color: 'hsl(20 40% 10%)' }}>Show me</Label>
              <div className="flex gap-2">
                {['Women', 'Men', 'Everyone'].map((g) => (
                  <button
                    key={g}
                    onClick={() => setGenderPref(g.toLowerCase())}
                    className="flex-1 py-3 rounded-xl text-sm font-medium transition-all duration-200"
                    style={{
                      background: genderPref === g.toLowerCase() ? 'hsl(24 95% 53%)' : 'rgba(255,255,255,0.75)',
                      color: genderPref === g.toLowerCase() ? 'hsl(30 40% 98%)' : 'hsl(20 40% 10%)',
                      border: '1px solid ' + (genderPref === g.toLowerCase() ? 'hsl(24 95% 53%)' : 'hsl(30 35% 88%)'),
                    }}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col items-center justify-center text-center py-12">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6" style={{ background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))' }}>
              <HiSparkles className="text-white" size={36} />
            </div>
            <h2 className="text-2xl font-bold mb-2" style={{ color: 'hsl(20 40% 10%)' }}>You are all set!</h2>
            <p className="text-sm mb-8 max-w-xs" style={{ color: 'hsl(20 25% 45%)' }}>
              Your profile is ready. Start discovering people who share your interests and vibe.
            </p>
            <Button
              onClick={handleFinish}
              className="w-full max-w-xs h-14 rounded-2xl text-base font-semibold shadow-lg"
              style={{ background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))', color: 'white' }}
            >
              <HiSparkles className="mr-2" size={18} />
              Start Matching
            </Button>
          </div>
        )}
      </div>

      {/* Bottom navigation for onboarding */}
      {step < 4 && (
        <div className="fixed bottom-0 left-0 right-0 p-6" style={{ background: 'linear-gradient(to top, hsl(30 40% 98%) 60%, transparent)' }}>
          <div className="max-w-[430px] mx-auto flex gap-3">
            {step > 0 && (
              <Button
                variant="outline"
                onClick={() => setStep((s) => s - 1)}
                className="flex-1 h-14 rounded-2xl text-base font-medium"
                style={{ borderColor: 'hsl(30 35% 88%)', color: 'hsl(20 40% 10%)' }}
              >
                Back
              </Button>
            )}
            <Button
              onClick={() => setStep((s) => s + 1)}
              disabled={!canProceed()}
              className="flex-1 h-14 rounded-2xl text-base font-semibold shadow-lg disabled:opacity-40"
              style={{ background: 'hsl(24 95% 53%)', color: 'white' }}
            >
              Continue
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

// ============================================================
// DISCOVER SCREEN
// ============================================================

function DiscoverScreenView({
  profiles,
  currentIndex,
  currentUser,
  compatibilityCache,
  loadingCompatibility,
  onSwipe,
  activeAgentId,
}: {
  profiles: Profile[]
  currentIndex: number
  currentUser: { name: string; age: number; bio: string; interests: string[] }
  compatibilityCache: Record<number, CompatibilityData>
  loadingCompatibility: boolean
  onSwipe: (direction: 'left' | 'right' | 'up') => void
  activeAgentId: string | null
}) {
  const [dragX, setDragX] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const startXRef = useRef(0)
  const cardRef = useRef<HTMLDivElement>(null)

  const profile = profiles[currentIndex]

  const handleDragStart = useCallback((clientX: number) => {
    setIsDragging(true)
    startXRef.current = clientX
  }, [])

  const handleDragMove = useCallback(
    (clientX: number) => {
      if (!isDragging) return
      const delta = clientX - startXRef.current
      setDragX(delta)
    },
    [isDragging]
  )

  const handleDragEnd = useCallback(() => {
    if (!isDragging) return
    setIsDragging(false)
    if (dragX > 100) {
      onSwipe('right')
    } else if (dragX < -100) {
      onSwipe('left')
    }
    setDragX(0)
  }, [isDragging, dragX, onSwipe])

  if (!profile) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6" style={{ background: 'hsl(30 30% 90%)' }}>
          <FiCompass size={40} style={{ color: 'hsl(20 25% 45%)' }} />
        </div>
        <h2 className="text-xl font-bold mb-2" style={{ color: 'hsl(20 40% 10%)' }}>No more profiles</h2>
        <p className="text-sm" style={{ color: 'hsl(20 25% 45%)' }}>Check back later for new people in your area.</p>
      </div>
    )
  }

  const compat = compatibilityCache[profile.id]
  const rotation = dragX * 0.08
  const opacity = Math.max(0, 1 - Math.abs(dragX) / 400)

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="px-5 pt-4 pb-3 flex items-center justify-between">
        <h1 className="font-serif text-2xl font-bold" style={{ color: 'hsl(24 95% 53%)' }}>FlameMatch</h1>
        <button className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.75)', border: '1px solid hsl(30 35% 88%)' }}>
          <FiBell size={18} style={{ color: 'hsl(20 40% 10%)' }} />
        </button>
      </div>

      {/* Card */}
      <div className="flex-1 px-4 pb-2 flex items-center justify-center">
        <div
          ref={cardRef}
          className="relative w-full max-w-sm rounded-3xl overflow-hidden shadow-xl cursor-grab active:cursor-grabbing select-none"
          style={{
            aspectRatio: '3/4.5',
            transform: `translateX(${dragX}px) rotate(${rotation}deg)`,
            transition: isDragging ? 'none' : 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
            opacity,
          }}
          onMouseDown={(e) => handleDragStart(e.clientX)}
          onMouseMove={(e) => handleDragMove(e.clientX)}
          onMouseUp={handleDragEnd}
          onMouseLeave={() => { if (isDragging) handleDragEnd() }}
          onTouchStart={(e) => handleDragStart(e.touches[0].clientX)}
          onTouchMove={(e) => handleDragMove(e.touches[0].clientX)}
          onTouchEnd={handleDragEnd}
        >
          {/* Profile gradient background */}
          <div className="absolute inset-0" style={{ background: PROFILE_GRADIENTS[profile.id % PROFILE_GRADIENTS.length] }} />

          {/* Swipe direction overlays */}
          {dragX > 40 && (
            <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center z-10 transition-opacity">
              <div className="border-4 border-green-500 rounded-2xl px-6 py-3 -rotate-12">
                <span className="text-green-500 text-3xl font-bold">LIKE</span>
              </div>
            </div>
          )}
          {dragX < -40 && (
            <div className="absolute inset-0 bg-red-500/20 flex items-center justify-center z-10 transition-opacity">
              <div className="border-4 border-red-500 rounded-2xl px-6 py-3 rotate-12">
                <span className="text-red-500 text-3xl font-bold">NOPE</span>
              </div>
            </div>
          )}

          {/* Bottom gradient overlay */}
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.3) 35%, transparent 60%)' }} />

          {/* Profile info */}
          <div className="absolute bottom-0 left-0 right-0 p-5 z-10">
            {/* AI Compatibility chip */}
            <div className="mb-3">
              {loadingCompatibility ? (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)' }}>
                  <HiSparkles className="text-yellow-300 animate-pulse" size={14} />
                  <Skeleton className="h-3 w-36 bg-white/20" />
                </div>
              ) : compat ? (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full max-w-full" style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)' }}>
                  <HiSparkles className="text-yellow-300 shrink-0" size={14} />
                  <span className="text-white text-xs truncate">{compat.insight}</span>
                  <Badge className="shrink-0 ml-1 text-[10px] font-bold px-1.5 py-0" style={{ background: 'hsl(24 95% 53%)', color: 'white', borderColor: 'transparent' }}>{compat.score}%</Badge>
                </div>
              ) : null}
            </div>

            {/* Name + verification */}
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-white text-2xl font-bold">{profile.name}, {profile.age}</h2>
              {profile.verified && (
                <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: 'hsl(24 95% 53%)' }}>
                  <FiCheck className="text-white" size={12} />
                </div>
              )}
            </div>

            {/* Distance */}
            <div className="flex items-center gap-1 mb-3">
              <FiMapPin className="text-white/70" size={12} />
              <span className="text-white/70 text-xs">{profile.distance} miles away</span>
            </div>

            {/* Interests */}
            <div className="flex flex-wrap gap-1.5">
              {Array.isArray(profile?.interests) && profile.interests.slice(0, 4).map((interest) => (
                <span
                  key={interest}
                  className="px-2.5 py-1 rounded-full text-xs font-medium text-white"
                  style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.15)' }}
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="px-6 pb-4 flex items-center justify-center gap-5">
        <button
          onClick={() => onSwipe('left')}
          className="w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-transform duration-200 hover:scale-110 active:scale-95"
          style={{ background: 'white', border: '2px solid hsl(0 84% 60%)' }}
        >
          <FiX size={24} style={{ color: 'hsl(0 84% 60%)' }} />
        </button>
        <button
          onClick={() => onSwipe('up')}
          className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-transform duration-200 hover:scale-110 active:scale-95"
          style={{ background: 'white', border: '2px solid #3b82f6' }}
        >
          <FiStar size={20} style={{ color: '#3b82f6' }} />
        </button>
        <button
          onClick={() => onSwipe('right')}
          className="w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-transform duration-200 hover:scale-110 active:scale-95"
          style={{ background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))' }}
        >
          <FiHeart size={24} className="text-white" />
        </button>
      </div>
    </div>
  )
}

// ============================================================
// MATCH OVERLAY
// ============================================================

function MatchOverlay({
  profile,
  currentUser,
  onMessage,
  onKeepSwiping,
}: {
  profile: Profile
  currentUser: { name: string }
  onMessage: () => void
  onKeepSwiping: () => void
}) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, rgba(234,88,12,0.9), rgba(220,38,38,0.85))' }}>
      <div className={`text-center px-8 transition-all duration-700 ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}>
        {/* Hearts floating animation */}
        <div className="relative mb-8">
          <div className="flex items-center justify-center gap-6">
            <div className="w-24 h-24 rounded-full shadow-2xl border-4 border-white overflow-hidden" style={{ background: PROFILE_GRADIENTS[0] }}>
              <div className="w-full h-full flex items-center justify-center text-white text-2xl font-bold">{currentUser.name.charAt(0)}</div>
            </div>
            <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.25)' }}>
              <FiHeart size={24} className="text-white" />
            </div>
            <div className="w-24 h-24 rounded-full shadow-2xl border-4 border-white overflow-hidden" style={{ background: PROFILE_GRADIENTS[profile.id % PROFILE_GRADIENTS.length] }}>
              <div className="w-full h-full flex items-center justify-center text-white text-2xl font-bold">{profile.name.charAt(0)}</div>
            </div>
          </div>
        </div>

        <h1 className="font-serif text-4xl font-bold text-white mb-2">It&apos;s a Match!</h1>
        <p className="text-white/80 text-sm mb-10">You and {profile.name} liked each other</p>

        <div className="space-y-3 max-w-xs mx-auto">
          <Button onClick={onMessage} className="w-full h-14 rounded-2xl text-base font-semibold bg-white hover:bg-white/90" style={{ color: 'hsl(24 95% 53%)' }}>
            <FiMessageCircle className="mr-2" size={18} />
            Send a Message
          </Button>
          <Button onClick={onKeepSwiping} variant="ghost" className="w-full h-12 rounded-2xl text-base text-white/90 hover:text-white hover:bg-white/10">
            Keep Swiping
          </Button>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// MATCHES SCREEN
// ============================================================

function MatchesScreenView({
  matches,
  onOpenChat,
}: {
  matches: MatchProfile[]
  onOpenChat: (match: MatchProfile) => void
}) {
  const newMatches = matches.filter((m) => m.lastMessage === '' || m.timestamp === 'New match!')

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="px-5 pt-4 pb-3">
        <h1 className="text-2xl font-bold" style={{ color: 'hsl(20 40% 10%)' }}>Matches</h1>
      </div>

      <ScrollArea className="flex-1">
        <div className="px-5 pb-24">
          {/* New matches horizontal scroll */}
          {newMatches.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3" style={{ color: 'hsl(20 25% 45%)' }}>New Matches</h3>
              <div className="flex gap-4 overflow-x-auto pb-2 -mx-1 px-1">
                {newMatches.map((match) => (
                  <button
                    key={match.id}
                    onClick={() => onOpenChat(match)}
                    className="flex flex-col items-center shrink-0 gap-2"
                  >
                    <div className="w-16 h-16 rounded-full border-2 p-0.5" style={{ borderColor: 'hsl(24 95% 53%)' }}>
                      <div className="w-full h-full rounded-full flex items-center justify-center text-white font-bold" style={{ background: PROFILE_GRADIENTS[match.id % PROFILE_GRADIENTS.length] }}>
                        {match.name.charAt(0)}
                      </div>
                    </div>
                    <span className="text-xs font-medium" style={{ color: 'hsl(20 40% 10%)' }}>{match.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Message list */}
          <div>
            <h3 className="text-sm font-semibold mb-3" style={{ color: 'hsl(20 25% 45%)' }}>Messages</h3>
            {matches.length === 0 ? (
              <div className="text-center py-12">
                <FiHeart size={40} className="mx-auto mb-4" style={{ color: 'hsl(30 30% 90%)' }} />
                <p className="text-sm" style={{ color: 'hsl(20 25% 45%)' }}>No matches yet. Keep swiping!</p>
              </div>
            ) : (
              <div className="space-y-1">
                {matches.map((match) => (
                  <button
                    key={match.id}
                    onClick={() => onOpenChat(match)}
                    className="w-full flex items-center gap-3 p-3 rounded-2xl transition-all duration-200 hover:scale-[1.01]"
                    style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)' }}
                  >
                    <div className="w-14 h-14 rounded-full shrink-0 flex items-center justify-center text-white font-bold text-lg" style={{ background: PROFILE_GRADIENTS[match.id % PROFILE_GRADIENTS.length] }}>
                      {match.name.charAt(0)}
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-semibold text-sm" style={{ color: 'hsl(20 40% 10%)' }}>{match.name}</span>
                        {match.verified && <FiCheck size={12} style={{ color: 'hsl(24 95% 53%)' }} />}
                      </div>
                      <p className="text-xs truncate" style={{ color: 'hsl(20 25% 45%)' }}>
                        {match.lastMessage || 'Say hello!'}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-[10px]" style={{ color: 'hsl(20 25% 45%)' }}>{match.timestamp}</span>
                      {match.unread > 0 && (
                        <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white" style={{ background: 'hsl(24 95% 53%)' }}>
                          {match.unread}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}

// ============================================================
// CHAT SCREEN
// ============================================================

function ChatScreenView({
  match,
  currentUser,
  messages,
  onSendMessage,
  onBack,
  suggestions,
  loadingSuggestions,
  onRequestSuggestions,
  onUseSuggestion,
  onDismissSuggestions,
}: {
  match: MatchProfile
  currentUser: { name: string; age: number; bio: string; interests: string[] }
  messages: ChatMessage[]
  onSendMessage: (text: string) => void
  onBack: () => void
  suggestions: Suggestion[]
  loadingSuggestions: boolean
  onRequestSuggestions: () => void
  onUseSuggestion: (text: string) => void
  onDismissSuggestions: () => void
}) {
  const [inputText, setInputText] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (!inputText.trim()) return
    onSendMessage(inputText.trim())
    setInputText('')
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Chat header */}
      <div className="px-4 py-3 flex items-center gap-3" style={{ background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(16px)', borderBottom: '1px solid hsl(30 35% 88%)' }}>
        <button onClick={onBack} className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'hsl(30 30% 90%)' }}>
          <FiArrowLeft size={16} style={{ color: 'hsl(20 40% 10%)' }} />
        </button>
        <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ background: PROFILE_GRADIENTS[match.id % PROFILE_GRADIENTS.length] }}>
          {match.name.charAt(0)}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-sm" style={{ color: 'hsl(20 40% 10%)' }}>{match.name}</span>
            {match.verified && <FiCheck size={11} style={{ color: 'hsl(24 95% 53%)' }} />}
          </div>
          <span className="text-[10px]" style={{ color: 'hsl(20 25% 45%)' }}>Online now</span>
        </div>
        <button className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'hsl(30 30% 90%)' }}>
          <FiVideo size={16} style={{ color: 'hsl(20 40% 10%)' }} />
        </button>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-4 py-4">
        <div className="space-y-3 pb-4">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <p className="text-sm" style={{ color: 'hsl(20 25% 45%)' }}>Start a conversation with {match.name}!</p>
            </div>
          )}
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
              <div
                className="max-w-[75%] px-4 py-2.5 rounded-2xl"
                style={
                  msg.sender === 'me'
                    ? { background: 'hsl(24 95% 53%)', color: 'white', borderBottomRightRadius: '4px' }
                    : { background: 'rgba(255,255,255,0.85)', color: 'hsl(20 40% 10%)', border: '1px solid hsl(30 35% 88%)', borderBottomLeftRadius: '4px', backdropFilter: 'blur(8px)' }
                }
              >
                <p className="text-sm leading-relaxed">{msg.text}</p>
                <p className={`text-[10px] mt-1 ${msg.sender === 'me' ? 'text-white/60' : ''}`} style={msg.sender !== 'me' ? { color: 'hsl(20 25% 45%)' } : undefined}>{msg.time}</p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Suggestions area */}
      {(loadingSuggestions || suggestions.length > 0) && (
        <div className="px-4 pb-2">
          {loadingSuggestions ? (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10 w-40 rounded-full shrink-0" style={{ background: 'hsl(30 30% 90%)' }} />
              ))}
            </div>
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => onUseSuggestion(s.text)}
                  className="shrink-0 px-3 py-2 rounded-full text-xs font-medium transition-all duration-200 hover:scale-105"
                  style={{ background: 'rgba(255,255,255,0.85)', border: '1px solid hsl(30 35% 88%)', color: 'hsl(20 40% 10%)', backdropFilter: 'blur(8px)' }}
                >
                  <span>{s.text}</span>
                  <span className="ml-1.5 text-[9px] uppercase font-bold" style={{ color: 'hsl(24 95% 53%)' }}>{s.type}</span>
                </button>
              ))}
              <button
                onClick={onDismissSuggestions}
                className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center self-center"
                style={{ background: 'hsl(30 30% 90%)' }}
              >
                <FiX size={12} style={{ color: 'hsl(20 25% 45%)' }} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Input */}
      <div className="px-4 py-3 flex items-center gap-2" style={{ background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(16px)', borderTop: '1px solid hsl(30 35% 88%)' }}>
        <button
          onClick={onRequestSuggestions}
          disabled={loadingSuggestions}
          className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 hover:scale-105"
          style={{ background: 'linear-gradient(135deg, hsl(24 95% 53%), hsl(12 80% 50%))' }}
        >
          {loadingSuggestions ? (
            <FiLoader size={16} className="text-white animate-spin" />
          ) : (
            <FiZap size={16} className="text-white" />
          )}
        </button>
        <div className="flex-1 relative">
          <Input
            placeholder="Type a message..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSend() }}
            className="rounded-full pr-4 h-10 text-sm"
            style={{ background: 'hsl(30 40% 96%)', borderColor: 'hsl(30 35% 88%)' }}
          />
        </div>
        <button
          onClick={handleSend}
          disabled={!inputText.trim()}
          className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 disabled:opacity-40"
          style={{ background: 'hsl(24 95% 53%)' }}
        >
          <FiSend size={16} className="text-white" />
        </button>
      </div>
    </div>
  )
}

// ============================================================
// PROFILE SCREEN
// ============================================================

function ProfileScreenView({
  currentUser,
  onUpdateBio,
  onUpdateInterests,
}: {
  currentUser: { name: string; age: number; bio: string; interests: string[]; verified: boolean }
  onUpdateBio: (bio: string) => void
  onUpdateInterests: (interests: string[]) => void
}) {
  const [editingBio, setEditingBio] = useState(false)
  const [bioText, setBioText] = useState(currentUser.bio)
  const [editingInterests, setEditingInterests] = useState(false)
  const [tempInterests, setTempInterests] = useState<string[]>(currentUser.interests)
  const [notificationsOn, setNotificationsOn] = useState(true)
  const [privacyMode, setPrivacyMode] = useState(false)

  const handleSaveBio = () => {
    onUpdateBio(bioText)
    setEditingBio(false)
  }

  const handleSaveInterests = () => {
    onUpdateInterests(tempInterests)
    setEditingInterests(false)
  }

  const toggleTempInterest = (interest: string) => {
    setTempInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    )
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="px-5 pt-4 pb-3 flex items-center justify-between">
        <h1 className="text-2xl font-bold" style={{ color: 'hsl(20 40% 10%)' }}>Profile</h1>
        <button className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.75)', border: '1px solid hsl(30 35% 88%)' }}>
          <FiSettings size={18} style={{ color: 'hsl(20 40% 10%)' }} />
        </button>
      </div>

      <ScrollArea className="flex-1">
        <div className="px-5 pb-28 space-y-4">
          {/* Profile preview card */}
          <div className="rounded-3xl overflow-hidden shadow-lg" style={{ background: PROFILE_GRADIENTS[0] }}>
            <div className="relative pt-40 pb-5 px-5" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent)' }}>
              <div className="absolute top-4 right-4">
                <button className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.3)', backdropFilter: 'blur(8px)' }}>
                  <FiCamera size={14} className="text-white" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <h2 className="text-white text-2xl font-bold">{currentUser.name}, {currentUser.age}</h2>
                {currentUser.verified && (
                  <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: 'hsl(24 95% 53%)' }}>
                    <FiCheck className="text-white" size={12} />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bio section */}
          <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)' }}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold" style={{ color: 'hsl(20 40% 10%)' }}>About Me</h3>
              <button onClick={() => { if (editingBio) handleSaveBio(); else setEditingBio(true) }}>
                {editingBio ? (
                  <FiCheck size={16} style={{ color: 'hsl(24 95% 53%)' }} />
                ) : (
                  <FiEdit3 size={14} style={{ color: 'hsl(20 25% 45%)' }} />
                )}
              </button>
            </div>
            {editingBio ? (
              <Textarea
                value={bioText}
                onChange={(e) => setBioText(e.target.value.slice(0, 500))}
                rows={3}
                className="rounded-xl resize-none text-sm"
                style={{ background: 'hsl(30 40% 96%)', borderColor: 'hsl(30 35% 88%)' }}
              />
            ) : (
              <p className="text-sm leading-relaxed" style={{ color: 'hsl(20 25% 45%)' }}>{currentUser.bio || 'Add a bio to let people know more about you.'}</p>
            )}
          </div>

          {/* Interests section */}
          <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)' }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold" style={{ color: 'hsl(20 40% 10%)' }}>Interests</h3>
              <button onClick={() => { if (editingInterests) handleSaveInterests(); else { setTempInterests(currentUser.interests); setEditingInterests(true) } }}>
                {editingInterests ? (
                  <FiCheck size={16} style={{ color: 'hsl(24 95% 53%)' }} />
                ) : (
                  <FiEdit3 size={14} style={{ color: 'hsl(20 25% 45%)' }} />
                )}
              </button>
            </div>
            {editingInterests ? (
              <div className="flex flex-wrap gap-2">
                {ALL_INTERESTS.map((interest) => {
                  const sel = tempInterests.includes(interest)
                  return (
                    <button
                      key={interest}
                      onClick={() => toggleTempInterest(interest)}
                      className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                      style={{
                        background: sel ? 'hsl(24 95% 53%)' : 'hsl(30 40% 96%)',
                        color: sel ? 'white' : 'hsl(20 40% 10%)',
                        border: sel ? '1px solid hsl(24 95% 53%)' : '1px solid hsl(30 35% 88%)',
                      }}
                    >
                      {interest}
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {Array.isArray(currentUser?.interests) && currentUser.interests.map((interest) => (
                  <span
                    key={interest}
                    className="px-3 py-1.5 rounded-full text-xs font-medium"
                    style={{ background: 'hsl(24 95% 53%)', color: 'white' }}
                  >
                    {interest}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Verification */}
          <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)' }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: 'rgba(234,88,12,0.1)' }}>
                <FiShield size={18} style={{ color: 'hsl(24 95% 53%)' }} />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold" style={{ color: 'hsl(20 40% 10%)' }}>Verification</h3>
                <p className="text-xs" style={{ color: 'hsl(20 25% 45%)' }}>
                  {currentUser.verified ? 'Your profile is verified' : 'Verify your profile for more matches'}
                </p>
              </div>
              {currentUser.verified ? (
                <Badge style={{ background: 'rgba(34,197,94,0.1)', color: '#16a34a', border: 'none' }}>Verified</Badge>
              ) : (
                <Button size="sm" className="rounded-full text-xs" style={{ background: 'hsl(24 95% 53%)', color: 'white' }}>Verify</Button>
              )}
            </div>
          </div>

          {/* Settings */}
          <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)' }}>
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FiBell size={16} style={{ color: 'hsl(20 25% 45%)' }} />
                <span className="text-sm font-medium" style={{ color: 'hsl(20 40% 10%)' }}>Notifications</span>
              </div>
              <Switch checked={notificationsOn} onCheckedChange={setNotificationsOn} />
            </div>
            <Separator style={{ background: 'hsl(30 35% 88%)' }} />
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FiShield size={16} style={{ color: 'hsl(20 25% 45%)' }} />
                <span className="text-sm font-medium" style={{ color: 'hsl(20 40% 10%)' }}>Privacy Mode</span>
              </div>
              <Switch checked={privacyMode} onCheckedChange={setPrivacyMode} />
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}

// ============================================================
// AGENT STATUS PANEL
// ============================================================

function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  const agents = [
    { id: MATCH_COMPATIBILITY_AGENT_ID, name: 'Match Compatibility', purpose: 'Analyzes profile compatibility' },
    { id: ICEBREAKER_COACH_AGENT_ID, name: 'Icebreaker Coach', purpose: 'Suggests conversation starters' },
  ]

  return (
    <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)' }}>
      <h4 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'hsl(20 25% 45%)' }}>AI Agents</h4>
      <div className="space-y-2">
        {agents.map((agent) => (
          <div key={agent.id} className="flex items-center gap-2.5">
            <div className="relative">
              <div
                className="w-2 h-2 rounded-full"
                style={{
                  background: activeAgentId === agent.id ? 'hsl(24 95% 53%)' : '#22c55e',
                }}
              />
              {activeAgentId === agent.id && (
                <div className="absolute inset-0 w-2 h-2 rounded-full animate-ping" style={{ background: 'hsl(24 95% 53%)' }} />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate" style={{ color: 'hsl(20 40% 10%)' }}>{agent.name}</p>
              <p className="text-[10px] truncate" style={{ color: 'hsl(20 25% 45%)' }}>{agent.purpose}</p>
            </div>
            {activeAgentId === agent.id && (
              <Badge className="text-[9px] px-1.5 py-0" style={{ background: 'rgba(234,88,12,0.1)', color: 'hsl(24 95% 53%)', border: 'none' }}>Active</Badge>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ============================================================
// MAIN PAGE COMPONENT
// ============================================================

export default function Page() {
  // Navigation
  const [activeTab, setActiveTab] = useState<'discover' | 'matches' | 'chat' | 'profile'>('discover')
  const [isOnboarded, setIsOnboarded] = useState(false)
  const [showSampleData, setShowSampleData] = useState(false)

  // User
  const [currentUser, setCurrentUser] = useState({
    name: 'Alex',
    age: 28,
    bio: '',
    interests: [] as string[],
    photos: ['photo1', 'photo2'],
    verified: true,
    preferences: { ageRange: [21, 35], distance: 25, gender: 'everyone' },
  })

  // Discover
  const [profiles] = useState<Profile[]>(MOCK_PROFILES)
  const [currentProfileIndex, setCurrentProfileIndex] = useState(0)
  const [compatibilityCache, setCompatibilityCache] = useState<Record<number, CompatibilityData>>({})
  const [loadingCompatibility, setLoadingCompatibility] = useState(false)

  // Matches
  const [matches, setMatches] = useState<MatchProfile[]>([])
  const [showMatchOverlay, setShowMatchOverlay] = useState(false)
  const [lastMatchedProfile, setLastMatchedProfile] = useState<Profile | null>(null)

  // Chat
  const [activeChatMatch, setActiveChatMatch] = useState<MatchProfile | null>(null)
  const [chatMessages, setChatMessages] = useState<Record<number, ChatMessage[]>>(SAMPLE_MESSAGES)
  const [icebreakerSuggestions, setIcebreakerSuggestions] = useState<Suggestion[]>([])
  const [loadingSuggestions, setLoadingSuggestions] = useState(false)

  // Agent tracking
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Initialize sample data
  useEffect(() => {
    if (showSampleData && !isOnboarded) {
      setIsOnboarded(true)
      setCurrentUser((prev) => ({
        ...prev,
        name: 'Alex',
        age: 28,
        bio: 'Adventure seeker and coffee lover. I enjoy hiking on weekends and cooking experiments on weeknights. Looking for someone to explore the city with.',
        interests: ['Hiking', 'Coffee', 'Cooking', 'Travel', 'Photography'],
      }))
      const sampleMatches: MatchProfile[] = [
        { ...MOCK_PROFILES[0], lastMessage: 'Hey! How are you?', timestamp: '2m ago', unread: 2 },
        { ...MOCK_PROFILES[1], lastMessage: 'That hiking trail looks amazing!', timestamp: '1h ago', unread: 0 },
        { ...MOCK_PROFILES[4], lastMessage: '', timestamp: 'New match!', unread: 1 },
      ]
      setMatches(sampleMatches)
      setCompatibilityCache({
        3: { insight: 'You both share a love for nature and mindfulness activities', score: 85 },
        4: { insight: 'Fellow hikers and photography enthusiasts — a great outdoor match', score: 92 },
        6: { insight: 'You both love cooking and coffee — perfect brunch date potential', score: 78 },
      })
      setCurrentProfileIndex(2)
    }
  }, [showSampleData, isOnboarded])

  // Fetch compatibility when profile changes
  useEffect(() => {
    const profile = profiles[currentProfileIndex]
    if (!profile || !isOnboarded) return
    if (compatibilityCache[profile.id]) return

    let cancelled = false

    const fetchCompatibility = async () => {
      setLoadingCompatibility(true)
      setActiveAgentId(MATCH_COMPATIBILITY_AGENT_ID)
      try {
        const result = await callAIAgent(
          `Analyze compatibility between these two profiles:\n\nUser 1: ${JSON.stringify({ name: currentUser.name, age: currentUser.age, bio: currentUser.bio, interests: currentUser.interests })}\n\nUser 2: ${JSON.stringify({ name: profile.name, age: profile.age, bio: profile.bio, interests: profile.interests })}`,
          MATCH_COMPATIBILITY_AGENT_ID
        )
        if (!cancelled && result?.success) {
          const insight = result?.response?.result?.compatibility_insight ?? 'You two seem like a great match!'
          const score = result?.response?.result?.compatibility_score ?? Math.floor(Math.random() * 30) + 65
          setCompatibilityCache((prev) => ({
            ...prev,
            [profile.id]: { insight: String(insight), score: Number(score) },
          }))
        }
      } catch {
        // Silently handle errors
      } finally {
        if (!cancelled) {
          setLoadingCompatibility(false)
          setActiveAgentId(null)
        }
      }
    }

    fetchCompatibility()
    return () => { cancelled = true }
  }, [currentProfileIndex, isOnboarded, profiles, currentUser.name, currentUser.age, currentUser.bio, currentUser.interests, compatibilityCache])

  // Handle swipe
  const handleSwipe = useCallback(
    (direction: 'left' | 'right' | 'up') => {
      const profile = profiles[currentProfileIndex]
      if (!profile) return

      if (direction === 'right' || direction === 'up') {
        // Simulate ~50% match rate
        const isMatch = Math.random() > 0.5
        if (isMatch) {
          const newMatch: MatchProfile = {
            ...profile,
            lastMessage: '',
            timestamp: 'New match!',
            unread: 0,
          }
          setMatches((prev) => {
            if (prev.find((m) => m.id === newMatch.id)) return prev
            return [newMatch, ...prev]
          })
          setLastMatchedProfile(profile)
          setShowMatchOverlay(true)
        }
      }

      setCurrentProfileIndex((prev) => prev + 1)
    },
    [currentProfileIndex, profiles]
  )

  // Handle send message
  const handleSendMessage = useCallback(
    (text: string) => {
      if (!activeChatMatch) return
      const newMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        text,
        sender: 'me',
        time: 'Just now',
      }
      setChatMessages((prev) => ({
        ...prev,
        [activeChatMatch.id]: [...(prev[activeChatMatch.id] ?? []), newMsg],
      }))
      // Update last message in matches
      setMatches((prev) =>
        prev.map((m) =>
          m.id === activeChatMatch.id ? { ...m, lastMessage: text, timestamp: 'Just now', unread: 0 } : m
        )
      )
    },
    [activeChatMatch]
  )

  // Request icebreaker suggestions
  const handleRequestSuggestions = useCallback(async () => {
    if (!activeChatMatch) return
    setLoadingSuggestions(true)
    setActiveAgentId(ICEBREAKER_COACH_AGENT_ID)
    try {
      const result = await callAIAgent(
        `Generate conversation starters for these matched users:\n\nUser 1: ${JSON.stringify({ name: currentUser.name, age: currentUser.age, bio: currentUser.bio, interests: currentUser.interests })}\n\nUser 2: ${JSON.stringify({ name: activeChatMatch.name, age: activeChatMatch.age, bio: activeChatMatch.bio, interests: activeChatMatch.interests })}`,
        ICEBREAKER_COACH_AGENT_ID
      )
      if (result?.success) {
        const suggestions = Array.isArray(result?.response?.result?.suggestions)
          ? result.response.result.suggestions
          : []
        setIcebreakerSuggestions(
          suggestions.map((s: { text?: string; type?: string }) => ({
            text: s?.text ?? '',
            type: s?.type ?? 'playful',
          }))
        )
      }
    } catch {
      // Silently handle errors
    } finally {
      setLoadingSuggestions(false)
      setActiveAgentId(null)
    }
  }, [activeChatMatch, currentUser])

  // Onboarding complete handler
  const handleOnboardingComplete = (data: {
    name: string
    age: number
    bio: string
    interests: string[]
    ageRange: number[]
    distance: number
    genderPref: string
  }) => {
    setCurrentUser((prev) => ({
      ...prev,
      name: data.name,
      age: data.age,
      bio: data.bio,
      interests: data.interests,
      preferences: { ageRange: data.ageRange, distance: data.distance, gender: data.genderPref },
    }))
    setIsOnboarded(true)
  }

  // Open chat from match
  const handleOpenChat = (match: MatchProfile) => {
    setActiveChatMatch(match)
    setIcebreakerSuggestions([])
    setActiveTab('chat')
    // Clear unread
    setMatches((prev) => prev.map((m) => (m.id === match.id ? { ...m, unread: 0 } : m)))
  }

  const tabs = [
    { key: 'discover' as const, icon: FiCompass, label: 'Discover' },
    { key: 'matches' as const, icon: FiHeart, label: 'Matches' },
    { key: 'chat' as const, icon: FiMessageCircle, label: 'Chat' },
    { key: 'profile' as const, icon: FiUser, label: 'Profile' },
  ]

  const totalUnread = matches.reduce((sum, m) => sum + m.unread, 0)

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground">
        <div className="mx-auto max-w-[430px] min-h-screen relative" style={{ background: 'linear-gradient(135deg, hsl(30 50% 97%) 0%, hsl(20 45% 95%) 35%, hsl(40 40% 96%) 70%, hsl(15 35% 97%) 100%)' }}>
          {/* Sample data toggle */}
          <div className="fixed top-4 right-4 z-50 flex items-center gap-2 px-3 py-2 rounded-full" style={{ background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.18)', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
            <span className="text-[11px] font-medium" style={{ color: 'hsl(20 25% 45%)' }}>Sample Data</span>
            <Switch checked={showSampleData} onCheckedChange={setShowSampleData} />
          </div>

          {/* Match overlay */}
          {showMatchOverlay && lastMatchedProfile && (
            <MatchOverlay
              profile={lastMatchedProfile}
              currentUser={currentUser}
              onMessage={() => {
                setShowMatchOverlay(false)
                const matchEntry = matches.find((m) => m.id === lastMatchedProfile.id)
                if (matchEntry) {
                  handleOpenChat(matchEntry)
                }
              }}
              onKeepSwiping={() => setShowMatchOverlay(false)}
            />
          )}

          {/* Main content */}
          <div className="flex flex-col min-h-screen">
            {!isOnboarded ? (
              <OnboardingScreen onComplete={handleOnboardingComplete} />
            ) : (
              <>
                {activeTab === 'discover' && (
                  <DiscoverScreenView
                    profiles={profiles}
                    currentIndex={currentProfileIndex}
                    currentUser={currentUser}
                    compatibilityCache={compatibilityCache}
                    loadingCompatibility={loadingCompatibility}
                    onSwipe={handleSwipe}
                    activeAgentId={activeAgentId}
                  />
                )}

                {activeTab === 'matches' && (
                  <MatchesScreenView matches={matches} onOpenChat={handleOpenChat} />
                )}

                {activeTab === 'chat' && activeChatMatch && (
                  <ChatScreenView
                    match={activeChatMatch}
                    currentUser={currentUser}
                    messages={chatMessages[activeChatMatch.id] ?? []}
                    onSendMessage={handleSendMessage}
                    onBack={() => setActiveTab('matches')}
                    suggestions={icebreakerSuggestions}
                    loadingSuggestions={loadingSuggestions}
                    onRequestSuggestions={handleRequestSuggestions}
                    onUseSuggestion={(text) => {
                      handleSendMessage(text)
                      setIcebreakerSuggestions([])
                    }}
                    onDismissSuggestions={() => setIcebreakerSuggestions([])}
                  />
                )}

                {activeTab === 'chat' && !activeChatMatch && (
                  <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
                    <FiMessageCircle size={48} className="mb-4" style={{ color: 'hsl(30 30% 90%)' }} />
                    <h2 className="text-lg font-semibold mb-1" style={{ color: 'hsl(20 40% 10%)' }}>No active chat</h2>
                    <p className="text-sm mb-4" style={{ color: 'hsl(20 25% 45%)' }}>Go to Matches to start a conversation</p>
                    <Button onClick={() => setActiveTab('matches')} className="rounded-full" style={{ background: 'hsl(24 95% 53%)', color: 'white' }}>
                      View Matches
                    </Button>
                  </div>
                )}

                {activeTab === 'profile' && (
                  <ProfileScreenView
                    currentUser={{ ...currentUser, verified: true }}
                    onUpdateBio={(bio) => setCurrentUser((prev) => ({ ...prev, bio }))}
                    onUpdateInterests={(interests) => setCurrentUser((prev) => ({ ...prev, interests }))}
                  />
                )}

                {/* Agent status - show in Profile tab */}
                {activeTab === 'profile' && (
                  <div className="px-5 pb-28">
                    <AgentStatusPanel activeAgentId={activeAgentId} />
                  </div>
                )}

                {/* Bottom tab navigation */}
                <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40">
                  <div className="mx-3 mb-4 rounded-2xl flex items-center justify-around py-2" style={{ background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.3)', boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
                    {tabs.map((tab) => {
                      const isActive = activeTab === tab.key
                      const Icon = tab.icon
                      return (
                        <button
                          key={tab.key}
                          onClick={() => setActiveTab(tab.key)}
                          className="flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl transition-all duration-200 relative"
                          style={isActive ? { background: 'rgba(234,88,12,0.1)' } : undefined}
                        >
                          <div className="relative">
                            <Icon
                              size={22}
                              style={{ color: isActive ? 'hsl(24 95% 53%)' : 'hsl(20 25% 45%)' }}
                              strokeWidth={isActive ? 2.5 : 1.5}
                            />
                            {tab.key === 'matches' && totalUnread > 0 && (
                              <div className="absolute -top-1 -right-1.5 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white" style={{ background: 'hsl(0 84% 60%)' }}>
                                {totalUnread}
                              </div>
                            )}
                          </div>
                          <span
                            className="text-[10px] font-medium"
                            style={{ color: isActive ? 'hsl(24 95% 53%)' : 'hsl(20 25% 45%)' }}
                          >
                            {tab.label}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
