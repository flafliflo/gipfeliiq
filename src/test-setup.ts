// Erweitert expect um DOM-Matcher wie toBeInTheDocument und räumt nach jedem Test auf
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => cleanup())
