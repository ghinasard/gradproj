import { useState } from "react";

type NutrientIndicatorProps = {
  current: number;
  target: number;
  label: string;
  color: string;
}

const NutrientIndicator = ({ current, target, label, color }: NutrientIndicatorProps) => {
  const percentage = Math.min(Math.round((current / target) * 100), 100);
  
  return (
    <div className="text-center">
      <div className="flex items-end justify-center">
        <span className="text-lg font-semibold text-gray-800">{current}g</span>
        <span className="text-xs text-gray-500 mb-0.5 ml-0.5">/{target}g</span>
      </div>
      <p className="text-xs text-gray-500">{label}</p>
      <div className="w-16 h-1.5 bg-gray-200 rounded-full mt-1">
        <div 
          className={`h-full ${color} rounded-full`} 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

export default function CalorieProgress() {
  // In a real app, this would come from API/context
  const [calorieData, setCalorieData] = useState({
    current: 1265,
    target: 2000,
    nutrients: [
      { id: 1, label: "Protein", current: 65, target: 120, color: "bg-blue-500" },
      { id: 2, label: "Fat", current: 42, target: 70, color: "bg-yellow-500" },
      { id: 3, label: "Carbs", current: 135, target: 250, color: "bg-purple-500" }
    ]
  });
  
  const caloriesRemaining = calorieData.target - calorieData.current;
  const progressPercentage = Math.min((calorieData.current / calorieData.target) * 100, 100);
  const progressAngle = (progressPercentage / 100) * 180; // Half circle = 180 degrees
  
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-60 h-32 mb-4">
        {/* Single SVG for the progress arc */}
        <svg className="w-full" viewBox="0 0 200 100" style={{ position: 'absolute', top: 0, left: 0 }}>
          {/* Background Arc */}
          <path 
            d="M 100,100 A 50,50 0 1,1 100,99.99" 
            fill="none" 
            stroke="#e5e7eb" 
            strokeWidth="12" 
            strokeLinecap="round"
          />
          
          {/* Progress Arc */}
          <path 
            d={`M 100,100 A 50,50 0 ${progressAngle > 90 ? 1 : 0},1 ${100 + 50 * Math.sin(progressAngle * Math.PI / 180)},${100 - 50 * Math.cos(progressAngle * Math.PI / 180)}`}
            fill="none" 
            stroke="#3498db" 
            strokeWidth="12" 
            strokeLinecap="round"
          />
        </svg>
        
        {/* Text overlay positioned absolutely */}
        <div className="absolute top-0 left-0 w-full h-full flex justify-center">
          <div className="mt-4 text-center">
            <p className="text-sm font-medium text-gray-500">Calories</p>
            <div className="flex items-end justify-center">
              <span className="text-3xl font-bold text-gray-800">{calorieData.current.toLocaleString()}</span>
              <span className="text-sm text-gray-500 mb-1 ml-1">/{calorieData.target.toLocaleString()}</span>
            </div>
            <p className="text-sm text-green-500 font-medium">{caloriesRemaining} calories remaining</p>
          </div>
        </div>
      </div>
      
      {/* Nutrient indicators */}
      <div className="flex space-x-8 mt-2">
        {calorieData.nutrients.map(nutrient => (
          <NutrientIndicator
            key={nutrient.id}
            current={nutrient.current}
            target={nutrient.target}
            label={nutrient.label}
            color={nutrient.color}
          />
        ))}
      </div>
    </div>
  );
}
