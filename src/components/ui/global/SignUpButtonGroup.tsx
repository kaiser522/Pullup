import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

interface SignUpButtonGroupProps {
  onSelectionChange?: (selected: 'drivers' | 'riders') => void
  initialSelection?: 'drivers' | 'riders'
  className?: string
}

const SignUpButtonGroup = ({ 
  onSelectionChange, 
  initialSelection = 'drivers',
  className = '' 
}: SignUpButtonGroupProps) => {
  const [selectedOption, setSelectedOption] = useState<'drivers' | 'riders'>(initialSelection)
  const router = useRouter();

  const handleOptionClick = (option: 'drivers' | 'riders') => {
    setSelectedOption(option);
    onSelectionChange?.(option);
    router.push(`/${option === 'drivers' ? 'driver' : 'rider'}/login`);
  }

  return (
    <div className={`inline-flex bg-white rounded-full border border-gray-200 overflow-hidden ${className}`}>
      <button
        onClick={() => handleOptionClick('drivers')}
        className={`
          px-[18px] py-2 font-semibold text-[10px] transition-all duration-200
          ${selectedOption === 'drivers' 
            ? 'bg-primary text-white rounded-l-full' 
            : 'text-gray-700 hover:bg-gray-50 rounded-l-full'
          }
        `}
      >
        Drivers
      </button>
      <button
        onClick={() => handleOptionClick('riders')}
        className={`
          px-6 py-2 font-semibold text-[10px] transition-all duration-200
          ${selectedOption === 'riders' 
            ? 'bg-primary text-white rounded-r-full' 
            : 'text-gray-700 hover:bg-gray-50 rounded-r-full'
          }
        `}
      >
        Riders
      </button>
    </div>
  )
}

export default SignUpButtonGroup