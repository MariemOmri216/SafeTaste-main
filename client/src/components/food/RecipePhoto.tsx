import { ImageOff } from "lucide-react";

const RECIPE_PHOTOS = {
  bowl: {
    src: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=900&h=560&fit=crop&auto=format&q=85",
    alt: "Illustrative photograph of a colorful grain bowl",
    label: "Bowl inspiration",
  },
  salad: {
    src: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=900&h=560&fit=crop&auto=format&q=85",
    alt: "Illustrative photograph of a fresh salad",
    label: "Salad inspiration",
  },
  pizza: {
    src: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=900&h=560&fit=crop&auto=format&q=85",
    alt: "Illustrative photograph of a vegetable pizza",
    label: "Pizza inspiration",
  },
  ingredients: {
    src: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=900&h=560&fit=crop&auto=format&q=85",
    alt: "Fresh ingredients ready to inspire a recipe",
    label: "Ingredient inspiration",
  },
};

type RecipePhotoProps = {
  name: string;
  ingredients: string[];
  className?: string;
};

function getRecipePhoto(name: string, ingredients: string[]) {
  const description = `${name} ${ingredients.join(" ")}`.toLowerCase();
  if (/\b(pizza|flatbread)\b/.test(description)) {
    return RECIPE_PHOTOS.pizza;
  }
  if (/\b(bowl|grain|rice|quinoa)\b/.test(description)) {
    return RECIPE_PHOTOS.bowl;
  }
  if (/\b(salad|greens)\b/.test(description)) {
    return RECIPE_PHOTOS.salad;
  }
  return RECIPE_PHOTOS.ingredients;
}

export function RecipePhoto({ name, ingredients, className = "" }: RecipePhotoProps) {
  const photo = getRecipePhoto(name, ingredients);

  return (
    <div className={`group relative isolate overflow-hidden bg-secondary ${className}`}>
      <div className="absolute inset-0 flex items-center justify-center text-muted-foreground" aria-hidden="true">
        <ImageOff className="h-6 w-6" />
      </div>
      <img
        src={photo.src}
        alt={photo.alt}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        onError={(event) => {
          event.currentTarget.style.display = "none";
        }}
      />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-3 pb-3 pt-10">
        <span className="rounded-full border border-white/15 bg-black/35 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
          Illustrative photo · {photo.label}
        </span>
      </div>
    </div>
  );
}
