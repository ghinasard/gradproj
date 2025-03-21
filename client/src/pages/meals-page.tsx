import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { 
  Loader2, Search, Plus, AlertCircle, MoreVertical, 
  Pencil, Trash2, Copy, Share, CalendarRange 
} from "lucide-react";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Sidebar from "@/components/dashboard/Sidebar";

// Meal type definition
type Meal = {
  id: number;
  name: string;
  mealType: string;
  time: string;
  calories: number;
  ingredients: {
    name: string;
    quantity: string;
    calories: number;
    cookingMethod?: string;
  }[];
  date: string;
};

const mealTypes = ["Breakfast", "Lunch", "Dinner", "Snack"];
const cookingMethods = ["Raw", "Boiled", "Steamed", "Fried", "Grilled", "Baked", "Roasted", "Sautéed"];

// Ingredient schema
const ingredientSchema = z.object({
  name: z.string().min(2, "Ingredient name is required"),
  quantity: z.string().min(1, "Quantity is required"),
  cookingMethod: z.string().optional(),
  calories: z.number().min(0, "Calories must be a positive number").or(z.string().regex(/^\d+$/).transform(Number))
});

// Recipe schema
const recipeSchema = z.object({
  name: z.string().min(2, "Recipe name is required"),
  servingSize: z.string().min(1, "Serving size is required"),
  calories: z.number().min(0, "Calories must be a positive number").or(z.string().regex(/^\d+$/).transform(Number))
});

// Meal form schema
const addMealSchema = z.object({
  name: z.string().min(2, "Meal name is required"),
  mealType: z.string().min(1, "Meal type is required"),
  date: z.string().min(1, "Date is required"),
  time: z.string().min(1, "Time is required"),
  inputMethod: z.enum(["ingredients", "recipe"]),
  ingredients: z.array(ingredientSchema).optional(),
  recipe: recipeSchema.optional()
});

type MealFormValues = z.infer<typeof addMealSchema>;

const defaultIngredient = {
  name: "",
  quantity: "",
  cookingMethod: "Raw",
  calories: 0
};

// Meal item component
const MealItem = ({ meal, onEdit, onDelete }: { meal: Meal, onEdit: (meal: Meal) => void, onDelete: (id: number) => void }) => {
  return (
    <Card className="mb-4">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <Badge className="mb-2">{meal.mealType}</Badge>
            <CardTitle className="text-lg">{meal.name}</CardTitle>
            <CardDescription>{meal.time} • {meal.calories} kcal</CardDescription>
          </div>
          <div className="relative">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(meal)}>
                  <Pencil className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onDelete(meal.id)} className="text-red-600">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Copy className="h-4 w-4 mr-2" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <CalendarRange className="h-4 w-4 mr-2" />
                  Add to Meal Plan
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Share className="h-4 w-4 mr-2" />
                  Share Recipe
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-1">
          <p className="text-sm font-medium text-gray-700">Ingredients:</p>
          <ul className="text-sm text-gray-600 list-disc pl-5">
            {meal.ingredients.map((ingredient, i) => (
              <li key={i}>
                {ingredient.name} ({ingredient.quantity}) 
                {ingredient.cookingMethod && ` - ${ingredient.cookingMethod}`} 
                - {ingredient.calories} kcal
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

// Add meal form component
const AddMealForm = ({ onClose }: { onClose: () => void }) => {
  const [ingredients, setIngredients] = useState([{ ...defaultIngredient }]);
  
  const form = useForm<MealFormValues>({
    resolver: zodResolver(addMealSchema),
    defaultValues: {
      name: "",
      mealType: "Breakfast",
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().split(' ')[0].substring(0, 5),
      inputMethod: "ingredients",
      ingredients: [{ ...defaultIngredient }],
      recipe: {
        name: "",
        servingSize: "",
        calories: 0
      }
    },
  });

  const inputMethod = form.watch("inputMethod");
  
  const addIngredient = () => {
    setIngredients([...ingredients, { ...defaultIngredient }]);
    const currentIngredients = form.getValues("ingredients") || [];
    form.setValue("ingredients", [...currentIngredients, { ...defaultIngredient }]);
  };
  
  const removeIngredient = (index: number) => {
    const updatedIngredients = [...ingredients];
    updatedIngredients.splice(index, 1);
    setIngredients(updatedIngredients);
    form.setValue("ingredients", updatedIngredients);
  };
  
  const onSubmit = (values: MealFormValues) => {
    console.log("Form submitted:", values);
    // Here you would normally save the meal via API
    onClose();
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Meal Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter meal name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="mealType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Meal Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select meal type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {mealTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="time"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Time</FormLabel>
                <FormControl>
                  <Input type="time" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Date</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="inputMethod"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Add meal by</FormLabel>
              <div className="flex space-x-4">
                <FormControl>
                  <div className="grid grid-cols-2 gap-2">
                    <label 
                      className={`flex items-center justify-center px-3 py-2 border rounded-md text-sm cursor-pointer ${field.value === 'ingredients' ? 'border-primary bg-primary/10 text-primary' : 'border-gray-300'}`} 
                      onClick={() => field.onChange("ingredients")}
                    >
                      Ingredients
                    </label>
                    <label 
                      className={`flex items-center justify-center px-3 py-2 border rounded-md text-sm cursor-pointer ${field.value === 'recipe' ? 'border-primary bg-primary/10 text-primary' : 'border-gray-300'}`} 
                      onClick={() => field.onChange("recipe")}
                    >
                      Recipe
                    </label>
                  </div>
                </FormControl>
              </div>
            </FormItem>
          )}
        />
        
        {inputMethod === "ingredients" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium">Ingredients</h3>
              <Button type="button" variant="outline" size="sm" onClick={addIngredient}>
                <Plus className="h-4 w-4 mr-2" />
                Add Ingredient
              </Button>
            </div>
            
            {ingredients.map((_, index) => (
              <div key={index} className="p-3 border rounded-md">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="text-sm font-medium">Ingredient {index + 1}</h4>
                  {ingredients.length > 1 && (
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      className="text-red-500 h-8 px-2"
                      onClick={() => removeIngredient(index)}
                    >
                      Remove
                    </Button>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name={`ingredients.${index}.name`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Chicken breast" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name={`ingredients.${index}.quantity`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Quantity</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 100g" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <FormField
                    control={form.control}
                    name={`ingredients.${index}.cookingMethod`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Cooking Method</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select method" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {cookingMethods.map((method) => (
                              <SelectItem key={method} value={method}>
                                {method}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name={`ingredients.${index}.calories`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Calories</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="kcal" 
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
        
        {inputMethod === "recipe" && (
          <div className="space-y-4 p-3 border rounded-md">
            <h3 className="text-sm font-medium">Recipe Details</h3>
            
            <FormField
              control={form.control}
              name="recipe.name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Recipe Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Chicken Stir Fry" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="recipe.servingSize"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Serving Size</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 1 cup" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="recipe.calories"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Calories</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="kcal" 
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        )}
        
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Add Meal</Button>
        </DialogFooter>
      </form>
    </Form>
  );
};

// Edit meal form component
const EditMealForm = ({ meal, onClose }: { meal: Meal, onClose: () => void }) => {
  const [ingredients, setIngredients] = useState(
    meal.ingredients.map(ing => ({
      name: ing.name,
      quantity: ing.quantity,
      calories: ing.calories,
      cookingMethod: ing.cookingMethod || "Raw"
    }))
  );
  
  const form = useForm<MealFormValues>({
    resolver: zodResolver(addMealSchema),
    defaultValues: {
      name: meal.name,
      mealType: meal.mealType,
      date: meal.date,
      time: meal.time,
      inputMethod: "ingredients",
      ingredients: meal.ingredients.map(ing => ({
        name: ing.name,
        quantity: ing.quantity,
        calories: ing.calories,
        cookingMethod: ing.cookingMethod || "Raw"
      })),
      recipe: {
        name: "",
        servingSize: "",
        calories: 0
      }
    },
  });

  const inputMethod = form.watch("inputMethod");
  
  const addIngredient = () => {
    setIngredients([...ingredients, { ...defaultIngredient }]);
    const currentIngredients = form.getValues("ingredients") || [];
    form.setValue("ingredients", [...currentIngredients, { ...defaultIngredient }]);
  };
  
  const removeIngredient = (index: number) => {
    const updatedIngredients = [...ingredients];
    updatedIngredients.splice(index, 1);
    setIngredients(updatedIngredients);
    form.setValue("ingredients", updatedIngredients);
  };
  
  const onSubmit = (values: MealFormValues) => {
    console.log("Form updated:", values);
    // Here you would normally update the meal via API
    onClose();
  };
  
  // Set the button text appropriately for editing

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Meal Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter meal name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="mealType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Meal Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select meal type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {mealTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="time"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Time</FormLabel>
                <FormControl>
                  <Input type="time" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Date</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="inputMethod"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Add meal by</FormLabel>
              <div className="flex space-x-4">
                <FormControl>
                  <div className="grid grid-cols-2 gap-2">
                    <label 
                      className={`flex items-center justify-center px-3 py-2 border rounded-md text-sm cursor-pointer ${field.value === 'ingredients' ? 'border-primary bg-primary/10 text-primary' : 'border-gray-300'}`} 
                      onClick={() => field.onChange("ingredients")}
                    >
                      Ingredients
                    </label>
                    <label 
                      className={`flex items-center justify-center px-3 py-2 border rounded-md text-sm cursor-pointer ${field.value === 'recipe' ? 'border-primary bg-primary/10 text-primary' : 'border-gray-300'}`} 
                      onClick={() => field.onChange("recipe")}
                    >
                      Recipe
                    </label>
                  </div>
                </FormControl>
              </div>
            </FormItem>
          )}
        />
        
        {inputMethod === "ingredients" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium">Ingredients</h3>
              <Button type="button" variant="outline" size="sm" onClick={addIngredient}>
                <Plus className="h-4 w-4 mr-2" />
                Add Ingredient
              </Button>
            </div>
            
            {ingredients.map((_, index) => (
              <div key={index} className="p-3 border rounded-md">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="text-sm font-medium">Ingredient {index + 1}</h4>
                  {ingredients.length > 1 && (
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      className="text-red-500 h-8 px-2"
                      onClick={() => removeIngredient(index)}
                    >
                      Remove
                    </Button>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name={`ingredients.${index}.name`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Chicken breast" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name={`ingredients.${index}.quantity`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Quantity</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 100g" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <FormField
                    control={form.control}
                    name={`ingredients.${index}.cookingMethod`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Cooking Method</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select method" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {cookingMethods.map((method) => (
                              <SelectItem key={method} value={method}>
                                {method}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name={`ingredients.${index}.calories`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Calories</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="kcal" 
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
        
        {inputMethod === "recipe" && (
          <div className="space-y-4 p-3 border rounded-md">
            <h3 className="text-sm font-medium">Recipe Details</h3>
            
            <FormField
              control={form.control}
              name="recipe.name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Recipe Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Chicken Stir Fry" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="recipe.servingSize"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Serving Size</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 1 cup" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="recipe.calories"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Calories</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="kcal" 
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        )}
        
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Update Meal</Button>
        </DialogFooter>
      </form>
    </Form>
  );
};

// Main meals page component
export default function MealsPage() {
  const { user } = useAuth();
  const [isAddMealOpen, setIsAddMealOpen] = useState(false);
  const [isEditMealOpen, setIsEditMealOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("today");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentMeal, setCurrentMeal] = useState<Meal | null>(null);
  
  // Fetching meals data
  const { 
    data: meals = [], 
    isLoading, 
    error 
  } = useQuery<Meal[]>({
    queryKey: ["/api/meals"],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!user
  });
  
  // Mock data for demonstration
  const [mealsList, setMealsList] = useState<Meal[]>([
    {
      id: 1,
      name: "Morning Oatmeal",
      mealType: "Breakfast",
      time: "8:30 AM",
      calories: 320,
      ingredients: [
        { name: "Oatmeal", quantity: "1 cup", calories: 150, cookingMethod: "Boiled" },
        { name: "Banana", quantity: "1 medium", calories: 105, cookingMethod: "Raw" },
        { name: "Honey", quantity: "1 tbsp", calories: 65, cookingMethod: "Raw" }
      ],
      date: "2023-04-15"
    },
    {
      id: 2,
      name: "Grilled Chicken Salad",
      mealType: "Lunch",
      time: "12:45 PM",
      calories: 410,
      ingredients: [
        { name: "Chicken Breast", quantity: "150g", cookingMethod: "Grilled", calories: 230 },
        { name: "Mixed Greens", quantity: "2 cups", calories: 30, cookingMethod: "Raw" },
        { name: "Cherry Tomatoes", quantity: "1/2 cup", calories: 25, cookingMethod: "Raw" },
        { name: "Olive Oil", quantity: "1 tbsp", calories: 120, cookingMethod: "Raw" },
        { name: "Balsamic Vinegar", quantity: "1 tbsp", calories: 5, cookingMethod: "Raw" }
      ],
      date: "2023-04-15"
    },
    {
      id: 3,
      name: "Baked Salmon Dinner",
      mealType: "Dinner",
      time: "7:30 PM",
      calories: 520,
      ingredients: [
        { name: "Salmon Fillet", quantity: "200g", cookingMethod: "Baked", calories: 350 },
        { name: "Asparagus", quantity: "100g", cookingMethod: "Steamed", calories: 40 },
        { name: "Sweet Potato", quantity: "150g", cookingMethod: "Roasted", calories: 130 }
      ],
      date: "2023-04-15"
    }
  ]);
  
  const handleEditMeal = (meal: Meal) => {
    setCurrentMeal(meal);
    setIsEditMealOpen(true);
  };
  
  const handleDeleteMeal = (id: number) => {
    if (confirm("Are you sure you want to delete this meal?")) {
      setMealsList(mealsList.filter(meal => meal.id !== id));
    }
  };
  
  const displayMeals = mealsList.filter(meal => 
    meal.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    meal.ingredients.some(ing => ing.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="container mx-auto py-6 px-4 max-w-5xl">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">Meals</h1>
            
            <Dialog open={isAddMealOpen} onOpenChange={setIsAddMealOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Meal
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[525px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add a New Meal</DialogTitle>
                  <DialogDescription>
                    Track your food intake by adding meal details.
                  </DialogDescription>
                </DialogHeader>
                <AddMealForm onClose={() => setIsAddMealOpen(false)} />
              </DialogContent>
            </Dialog>
            
            {/* Edit Meal Dialog */}
            <Dialog open={isEditMealOpen && !!currentMeal} onOpenChange={setIsEditMealOpen}>
              <DialogContent className="sm:max-w-[525px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Edit Meal</DialogTitle>
                  <DialogDescription>
                    Update your meal information.
                  </DialogDescription>
                </DialogHeader>
                {currentMeal && <EditMealForm meal={currentMeal} onClose={() => setIsEditMealOpen(false)} />}
              </DialogContent>
            </Dialog>
          </div>
          
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Search meals or ingredients..." 
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <Tabs defaultValue="today" value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid grid-cols-3 mb-6">
              <TabsTrigger value="today">Today</TabsTrigger>
              <TabsTrigger value="week">This Week</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>
            
            <TabsContent value="today" className="space-y-4">
              {isLoading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="h-10 w-10 animate-spin text-gray-400" />
                </div>
              ) : error ? (
                <div className="flex flex-col items-center py-10 text-center">
                  <AlertCircle className="h-10 w-10 text-red-500 mb-4" />
                  <h3 className="text-lg font-medium">Failed to load meals</h3>
                  <p className="text-gray-500">Please try again later</p>
                </div>
              ) : displayMeals.length === 0 ? (
                <div className="flex flex-col items-center py-10 text-center">
                  <p className="text-gray-500 mb-4">No meals found for today</p>
                  <Button onClick={() => setIsAddMealOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Meal
                  </Button>
                </div>
              ) : (
                <>
                  <div className="mb-4">
                    <h2 className="text-lg font-medium mb-2">Today's Meals</h2>
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <Card className="flex flex-col items-center justify-center p-4 text-center">
                        <h3 className="text-sm font-medium text-gray-500">Total Calories</h3>
                        <p className="text-3xl font-bold">{displayMeals.reduce((sum, meal) => sum + meal.calories, 0)}</p>
                        <p className="text-xs text-gray-500">kcal</p>
                      </Card>
                      <Card className="flex flex-col items-center justify-center p-4 text-center">
                        <h3 className="text-sm font-medium text-gray-500">Protein</h3>
                        <p className="text-3xl font-bold">65</p>
                        <p className="text-xs text-gray-500">g</p>
                      </Card>
                      <Card className="flex flex-col items-center justify-center p-4 text-center">
                        <h3 className="text-sm font-medium text-gray-500">Meals</h3>
                        <p className="text-3xl font-bold">{displayMeals.length}</p>
                        <p className="text-xs text-gray-500">today</p>
                      </Card>
                    </div>
                  </div>
                  
                  <div>
                    {displayMeals.map(meal => (
                      <MealItem 
                        key={meal.id} 
                        meal={meal} 
                        onEdit={handleEditMeal}
                        onDelete={handleDeleteMeal}
                      />
                    ))}
                  </div>
                </>
              )}
            </TabsContent>
            
            <TabsContent value="week">
              <div className="flex flex-col items-center py-10 text-center">
                <p className="text-gray-500">Weekly meal summary coming soon</p>
              </div>
            </TabsContent>
            
            <TabsContent value="history">
              <div className="flex flex-col items-center py-10 text-center">
                <p className="text-gray-500">Meal history and trends coming soon</p>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}