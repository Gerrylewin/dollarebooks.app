"use client"

import { useState, useEffect, useRef } from "react"

interface UseReadingEngagementOptions {
  scrollThreshold?: number // Percentage of page scrolled (default: 70)
  timeThreshold?: number // Time in seconds (default: 45)
  enabled?: boolean // Whether tracking is enabled
}

export function useReadingEngagement({
  scrollThreshold = 70,
  timeThreshold = 45,
  enabled = true,
}: UseReadingEngagementOptions = {}) {
  const [scrollDepth, setScrollDepth] = useState(0)
  const [timeSpent, setTimeSpent] = useState(0)
  const [shouldShowSignup, setShouldShowSignup] = useState(false)
  const startTimeRef = useRef<number>(Date.now())
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (!enabled) {
      return
    }

    // Track time spent
    intervalRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000)
      setTimeSpent(elapsed)
    }, 1000)

    // Track scroll depth
    const handleScroll = () => {
      const windowHeight = window.innerHeight
      const documentHeight = document.documentElement.scrollHeight
      const scrollTop = window.scrollY

      const maxScroll = documentHeight - windowHeight
      const currentScrollDepth = maxScroll > 0 
        ? Math.floor((scrollTop / maxScroll) * 100)
        : 0

      setScrollDepth(currentScrollDepth)
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    handleScroll() // Initial check

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      window.removeEventListener("scroll", handleScroll)
    }
  }, [enabled])

  useEffect(() => {
    if (!enabled) {
      return
    }

    // Check if thresholds are met
    const scrollMet = scrollDepth >= scrollThreshold
    const timeMet = timeSpent >= timeThreshold

    if (scrollMet || timeMet) {
      setShouldShowSignup(true)
    }
  }, [scrollDepth, timeSpent, scrollThreshold, timeThreshold, enabled])

  return {
    scrollDepth,
    timeSpent,
    shouldShowSignup,
    thresholds: {
      scroll: scrollThreshold,
      time: timeThreshold,
    },
  }
}

