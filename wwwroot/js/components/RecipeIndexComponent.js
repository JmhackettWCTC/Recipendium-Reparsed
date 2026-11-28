// Recipe Index component - Quasar Material Design recipe cards grid with filtering and sorting
export default {
    template: `
        <div class="recipe-index">
            <p v-if="apiMessage" :class="apiMessageError ? 'text-negative' : 'text-positive'" :role="apiMessageError ? 'alert' : 'status'">
                {{ apiMessage }}
            </p>
            <q-card class="filter-card q-mb-md" flat bordered>
                <q-card-section class="row items-center q-col-gutter-md">
                    <div class="col-12 col-md-5">
                        <q-input
                            v-model="searchQuery"
                            label="Search recipes..."
                            outlined
                            dense
                            clearable
                            placeholder="Search by name, ingredients, description"
                            @update:model-value="onSearchDebounce"
                        >
                            <template v-slot:prepend>
                                <q-icon name="search" />
                            </template>
                        </q-input>
                    </div>
                    <div class="col-6 col-md-3">
                        <q-select
                            v-model="selectedCategory"
                            :options="categoryOptions"
                            label="Category"
                            outlined
                            dense
                            clearable
                            emit-value
                            map-options
                            @update:model-value="onFilterChange"
                        />
                    </div>
                    <div class="col-6 col-md-3">
                        <q-select
                            v-model="selectedSort"
                            :options="sortOptions"
                            label="Sort by"
                            outlined
                            dense
                            emit-value
                            map-options
                            @update:model-value="onFilterChange"
                        />
                    </div>
                    <div class="col-12 col-md-1" v-if="canEdit">
                        <div class="text-right">
                            <q-btn
                                color="primary"
                                icon="add"
                                label="Add"
                                unelevated
                                dense
                                @click="openAddRecipeDialog"
                            />
                        </div>
                    </div>
                </q-card-section>
            </q-card>

            <div v-if="recipeCount > 0" class="text-caption text-grey-8 q-mb-sm">
                Showing {{ recipeCount }} recipe{{ recipeCount === 1 ? '' : 's' }}{{ categoryText }}
            </div>

            <div v-if="recipeCount === 0" class="no-recipes">
                <q-card flat bordered class="text-center q-pa-xl">
                    <q-icon name="restaurant_menu" size="64px" color="grey-5" />
                    <p class="text-body1 q-mt-md">{{ noRecipesText }}</p>
                    <q-btn
                        v-if="canEdit"
                        color="primary"
                        label="Add a Recipe"
                        icon="add"
                        unelevated
                        class="q-mt-md"
                        @click="openAddRecipeDialog"
                    />
                </q-card>
            </div>

            <div v-if="recipeCount > 0" class="row q-col-gutter-md">
                <div v-for="recipe in recipes" :key="recipe.id" class="col-12 col-md-4 col-lg-3">
                    <div class="q-card recipe-card" :data-id="recipe.id">
                        <!-- Recipe Image -->
                        <q-img
                            v-if="recipe.image"
                            :src="recipe.image"
                            :alt="recipe.name"
                            height="200px"
                            fit="cover"
                        >
                            <template v-slot:loading>
                                <div class="absolute-full row justify-center items-center">
                                    <q-spinner-colors style="color: orange" size="40px" />
                                </div>
                            </template>
                        </q-img>
                        <div v-else class="card__image-placeholder card-image-height" style="height: 200px; display: flex; align-items: center; justify-content: center; background: #f0f0f0;">
                            <span style="font-size: 48px;">🍽️</span>
                        </div>

                        <q-card-section>
                            <div class="row justify-between items-center q-mb-sm">
                                <div class="text-h6 ellipsis" :title="recipe.name">{{ recipe.name }}</div>
                                <q-badge v-if="recipe.categoryName" color="primary" :label="recipe.categoryName" />
                            </div>

                            <div class="recipe-card-meta row items-center q-mb-sm">
                                <div class="recipe-card-meta__item">
                                    <q-icon name="schedule" size="16px" color="secondary" />
                                    <span>{{ recipe.time }} mins</span>
                                </div>
                                <div class="recipe-card-meta__item">
                                    <q-icon name="set_meal" size="16px" color="accent" />
                                    <span>{{ recipe.servings }} servings</span>
                                </div>
                                <div class="recipe-card-meta__item">
                                    <q-icon name="star" size="16px" color="warning" />
                                    <span>{{ recipe.rating }} / 5</span>
                                </div>
                            </div>

                            <p class="text-body2 text-grey-8 ellipsis-2">{{ recipe.shortDescription }}</p>
                        </q-card-section>

                        <q-separator />

                        <q-card-actions align="around">
                            <q-btn
                                flat
                                dense
                                color="primary"
                                label="Show related"
                                icon="list"
                                class="show-related"
                                :loading="relatedLoading[recipe.id]"
                                :disable="relatedLoading[recipe.id]"
                                @click="showRelated(recipe.id)"
                            />
                            <a :href="'/Recipe/Details/' + recipe.id" class="q-btn q-btn--flat q-btn--dense">
                                <q-icon name="visibility" size="sm" class="q-mr-xs" />
                                Details
                            </a>
                            <q-btn
                                v-if="canEdit"
                                flat
                                dense
                                color="secondary"
                                label="Edit"
                                icon="edit"
                                @click="navigateTo('/Recipe/Edit/' + recipe.id)"
                            />
                            <q-btn
                                v-if="canEdit"
                                flat
                                dense
                                color="negative"
                                label="Delete"
                                icon="delete"
                                :loading="deletingRecipeId === recipe.id"
                                :disable="deletingRecipeId !== null"
                                @click="deleteRecipe(recipe)"
                            />
                        </q-card-actions>

                        <q-card-section v-if="relatedExpanded[recipe.id]" class="related-recipes q-pt-none">
                            <p v-if="relatedLoading[recipe.id]" class="text-caption">Loading related rows...</p>
                            <p v-else-if="relatedErrors[recipe.id]" class="text-negative" role="alert">
                                {{ relatedErrors[recipe.id] }}
                            </p>
                            <template v-else>
                                <p class="text-subtitle2">Related rows</p>
                                <ul v-if="relatedRows[recipe.id] && relatedRows[recipe.id].length" class="q-pl-md q-mb-none">
                                    <li v-for="subRecipe in relatedRows[recipe.id]" :key="subRecipe.id">
                                        <strong>{{ subRecipe.name }}</strong>
                                        <span v-if="subRecipe.ingredients"> — {{ subRecipe.ingredients }}</span>
                                        <span v-if="subRecipe.instructions"> — {{ subRecipe.instructions }}</span>
                                    </li>
                                </ul>
                                <p v-else class="text-caption">No related rows found.</p>
                            </template>
                        </q-card-section>
                    </div>
                </div>
            </div>
        </div>
        <dialog
            ref="addRecipeDialog"
            aria-labelledby="add-recipe-title"
            style="width: min(42rem, calc(100vw - 2rem)); max-height: calc(100vh - 2rem); overflow-y: auto; border: 0; border-radius: 12px; padding: 0; box-shadow: 0 12px 40px rgb(0 0 0 / 25%);"
        >
            <form method="post" action="/api/recipes" class="q-pa-md" @submit.prevent="addRecipe">
                <h1 id="add-recipe-title" class="text-h5 q-mt-none">Add a recipe</h1>
                <p v-if="addRecipeError" class="text-negative" role="alert" aria-live="assertive">{{ addRecipeError }}</p>
                <div class="row q-col-gutter-md">
                    <div class="col-12">
                        <label for="new-recipe-name" class="block q-mb-xs">Recipe name *</label>
                        <input id="new-recipe-name" v-model.trim="newRecipe.name" name="Name" type="text" minlength="2" maxlength="100" required autofocus class="full-width q-pa-sm" style="border: 1px solid #999; border-radius: 4px; font: inherit;" />
                    </div>
                    <div class="col-12 col-md-6">
                        <label for="new-recipe-category" class="block q-mb-xs">Category *</label>
                        <select id="new-recipe-category" v-model="newRecipe.categoryId" name="CategoryId" required class="full-width q-pa-sm" style="border: 1px solid #999; border-radius: 4px; font: inherit;">
                            <option disabled value="">Select a category</option>
                            <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
                        </select>
                    </div>
                    <div class="col-6 col-md-3">
                        <label for="new-recipe-time" class="block q-mb-xs">Time (minutes) *</label>
                        <input id="new-recipe-time" v-model.trim="newRecipe.time" name="Time" type="text" inputmode="numeric" pattern="[1-9][0-9]*" maxlength="50" required class="full-width q-pa-sm" style="border: 1px solid #999; border-radius: 4px; font: inherit;" />
                    </div>
                    <div class="col-6 col-md-3">
                        <label for="new-recipe-servings" class="block q-mb-xs">Servings *</label>
                        <input id="new-recipe-servings" v-model.trim="newRecipe.servings" name="Servings" type="text" inputmode="numeric" pattern="[1-9][0-9]*" maxlength="50" required class="full-width q-pa-sm" style="border: 1px solid #999; border-radius: 4px; font: inherit;" />
                    </div>
                    <div class="col-12">
                        <label for="new-recipe-ingredients" class="block q-mb-xs">Ingredients *</label>
                        <textarea id="new-recipe-ingredients" v-model.trim="newRecipe.ingredients" name="Ingredients" required rows="3" class="full-width q-pa-sm" style="border: 1px solid #999; border-radius: 4px; font: inherit; resize: vertical;"></textarea>
                    </div>
                    <div class="col-12">
                        <label for="new-recipe-instructions" class="block q-mb-xs">Instructions *</label>
                        <textarea id="new-recipe-instructions" v-model.trim="newRecipe.instructions" name="Instructions" required rows="3" class="full-width q-pa-sm" style="border: 1px solid #999; border-radius: 4px; font: inherit; resize: vertical;"></textarea>
                    </div>
                    <div class="col-12">
                        <label for="new-recipe-short-description" class="block q-mb-xs">Short description *</label>
                        <textarea id="new-recipe-short-description" v-model.trim="newRecipe.shortDescription" name="ShortDescription" minlength="5" maxlength="200" required rows="2" class="full-width q-pa-sm" style="border: 1px solid #999; border-radius: 4px; font: inherit; resize: vertical;"></textarea>
                    </div>
                    <div class="col-12">
                        <label for="new-recipe-long-description" class="block q-mb-xs">Long description *</label>
                        <textarea id="new-recipe-long-description" v-model.trim="newRecipe.longDescription" name="LongDescription" required rows="3" class="full-width q-pa-sm" style="border: 1px solid #999; border-radius: 4px; font: inherit; resize: vertical;"></textarea>
                    </div>
                    <div class="col-12">
                        <label for="new-recipe-image" class="block q-mb-xs">Image URL (optional)</label>
                        <input id="new-recipe-image" v-model.trim="newRecipe.image" name="Image" type="url" class="full-width q-pa-sm" style="border: 1px solid #999; border-radius: 4px; font: inherit;" />
                    </div>
                </div>
                <div class="row justify-end q-gutter-sm q-mt-md">
                    <button type="button" class="q-btn" @click="closeAddRecipeDialog">Cancel</button>
                    <button type="submit" class="q-btn bg-primary text-white" :disabled="addingRecipe">
                        {{ addingRecipe ? 'Saving…' : 'Create recipe' }}
                    </button>
                </div>
            </form>
        </dialog>
    `,
    props: {
        recipesJson: { type: String, required: true },
        categoriesJson: { type: String, required: true },
        currentCategory: { type: String, default: '' },
        currentSort: { type: String, default: 'nameAsc' },
        currentSearch: { type: String, default: '' },
        canEdit: { type: Boolean, default: false }
    },
    data() {
        return {
            selectedCategory: null,
            selectedSort: 'nameAsc',
            searchQuery: '',
            searchTimeout: null,
            localRecipes: null,
            newRecipe: {
                name: '',
                categoryId: '',
                time: '',
                servings: '',
                ingredients: '',
                instructions: '',
                shortDescription: '',
                longDescription: '',
                image: ''
            },
            addRecipeError: '',
            addingRecipe: false,
            apiMessage: '',
            apiMessageError: false,
            deletingRecipeId: null,
            relatedExpanded: {},
            relatedRows: {},
            relatedErrors: {},
            relatedLoading: {}
        };
    },
    computed: {
        recipes() {
            if (this.localRecipes !== null) {
                return this.localRecipes;
            }
            try {
                return JSON.parse(this.recipesJson);
            } catch (e) {
                return [];
            }
        },
        categories() {
            try {
                return JSON.parse(this.categoriesJson);
            } catch (e) {
                return [];
            }
        },
        categoryOptions() {
            return this.categories.map(c => ({ label: c.name, value: c.name }));
        },
        sortOptions() {
            return [
                { label: 'Name (A-Z)', value: 'nameAsc' },
                { label: 'Name (Z-A)', value: 'nameDesc' },
                { label: 'Rating (High-Low)', value: 'ratingDesc' },
                { label: 'Rating (Low-High)', value: 'ratingAsc' },
                { label: 'Time (Shortest)', value: 'timeAsc' },
                { label: 'Time (Longest)', value: 'timeDesc' }
            ];
        },
        recipeCount() {
            return this.recipes.length;
        },
        categoryText() {
            return this.selectedCategory ? ' in ' + this.selectedCategory : '';
        },
        noRecipesText() {
            return this.selectedCategory ? 'No recipes found in this category.' : 'No recipes found.';
        }
    },
    mounted() {
        if (this.currentCategory) {
            this.selectedCategory = this.currentCategory;
        }
        this.selectedSort = this.currentSort;
        this.searchQuery = this.currentSearch;
    },
    methods: {
        navigateTo(url) {
            window.location.href = url;
        },
        openAddRecipeDialog() {
            this.addRecipeError = '';
            this.newRecipe = {
                name: '',
                categoryId: '',
                time: '',
                servings: '',
                ingredients: '',
                instructions: '',
                shortDescription: '',
                longDescription: '',
                image: ''
            };
            this.$refs.addRecipeDialog?.showModal();
        },
        closeAddRecipeDialog() {
            this.$refs.addRecipeDialog?.close();
        },
        async apiErrorMessage(response, action) {
            const actionLabel = action === 'add' ? 'add' : 'delete';
            const fallback = `Could not ${actionLabel} the recipe (HTTP ${response.status}).`;

            if (response.redirected && /\/Account\/Login\b/i.test(response.url)) {
                return `Sign in as an Admin to ${actionLabel} a recipe.`;
            }
            if (response.redirected && /\/Account\/AccessDenied\b/i.test(response.url)) {
                return 'Your account does not have permission to change recipes.';
            }
            if (response.status === 401) {
                return `Sign in as an Admin to ${actionLabel} a recipe.`;
            }
            if (response.status === 403) {
                return 'Your account does not have permission to change recipes.';
            }

            const responseText = (await response.text()).trim();
            if (!responseText) {
                return fallback;
            }

            try {
                const payload = JSON.parse(responseText);
                const validationErrors = Object.values(payload.errors || {})
                    .flat()
                    .filter(message => typeof message === 'string' && message.trim());
                return validationErrors.length
                    ? validationErrors.join(' ')
                    : payload.detail || payload.title || payload.message || fallback;
            } catch (error) {
                return response.headers.get('content-type')?.includes('text/html')
                    ? fallback
                    : responseText.slice(0, 240);
            }
        },
        async addRecipe() {
            const payload = {
                name: this.newRecipe.name.trim(),
                categoryId: Number(this.newRecipe.categoryId),
                time: this.newRecipe.time.trim(),
                servings: this.newRecipe.servings.trim(),
                ingredients: this.newRecipe.ingredients.trim(),
                instructions: this.newRecipe.instructions.trim(),
                image: this.newRecipe.image.trim(),
                shortDescription: this.newRecipe.shortDescription.trim(),
                longDescription: this.newRecipe.longDescription.trim(),
                rating: 0,
                featured: false,
                subRecipes: []
            };

            if (payload.name.length < 2 || payload.categoryId < 1 || !/^[1-9]\d*$/.test(payload.time) || !/^[1-9]\d*$/.test(payload.servings) ||
                !payload.ingredients || !payload.instructions || payload.shortDescription.length < 5 || !payload.longDescription) {
                this.addRecipeError = 'Complete all required fields, using positive whole numbers for time and servings.';
                return;
            }

            this.addRecipeError = '';
            this.addingRecipe = true;
            try {
                const response = await fetch('/api/recipes', {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                if (response.redirected && /\/Account\/(?:Login|AccessDenied)\b/i.test(response.url)) {
                    this.addRecipeError = await this.apiErrorMessage(response, 'add');
                    return;
                }
                if (!response.ok) {
                    this.addRecipeError = await this.apiErrorMessage(response, 'add');
                    return;
                }

                this.closeAddRecipeDialog();
                window.location.reload();
            } catch (error) {
                this.addRecipeError = 'Could not reach the recipe API. Please try again.';
            } finally {
                this.addingRecipe = false;
            }
        },
        async deleteRecipe(recipe) {
            if (!window.confirm(`Delete “${recipe.name}”? This cannot be undone.`)) {
                return;
            }

            this.apiMessage = '';
            this.deletingRecipeId = recipe.id;
            try {
                const response = await fetch(`/api/recipes/${recipe.id}`, {
                    method: 'DELETE',
                    credentials: 'same-origin',
                    headers: { Accept: 'application/json' }
                });

                if (response.redirected && /\/Account\/(?:Login|AccessDenied)\b/i.test(response.url)) {
                    this.apiMessage = await this.apiErrorMessage(response, 'delete');
                    this.apiMessageError = true;
                    return;
                }
                if (response.status !== 204) {
                    this.apiMessage = await this.apiErrorMessage(response, 'delete');
                    this.apiMessageError = true;
                    return;
                }

                this.localRecipes = this.recipes.filter(item => item.id !== recipe.id);
                this.apiMessage = `${recipe.name} was deleted.`;
                this.apiMessageError = false;
            } catch (error) {
                this.apiMessage = 'Could not reach the recipe API. Please try again.';
                this.apiMessageError = true;
            } finally {
                this.deletingRecipeId = null;
            }
        },
        async showRelated(recipeId) {
            this.relatedExpanded[recipeId] = true;
            this.relatedErrors[recipeId] = '';
            this.relatedLoading[recipeId] = true;

            try {
                const response = await fetch(`/api/recipes/${recipeId}`, {
                    headers: { Accept: 'application/json' }
                });

                if (response.status !== 200) {
                    this.relatedErrors[recipeId] = `Could not load related rows (HTTP ${response.status}).`;
                    return;
                }

                const recipe = await response.json();
                this.relatedRows[recipeId] = Array.isArray(recipe.subRecipes) ? recipe.subRecipes : [];
            } catch (error) {
                this.relatedErrors[recipeId] = 'Could not load related rows. Please try again.';
            } finally {
                this.relatedLoading[recipeId] = false;
            }
        },
        onSearchDebounce() {
            if (this.searchTimeout) {
                clearTimeout(this.searchTimeout);
            }
            this.searchTimeout = setTimeout(() => {
                this.applyFilters();
            }, 300);
        },
        onFilterChange() {
            this.applyFilters();
        },
        applyFilters() {
            let url = '/Recipe/Index?';
            const params = [];
            if (this.searchQuery) {
                params.push('search=' + encodeURIComponent(this.searchQuery));
            }
            if (this.selectedCategory) {
                params.push('category=' + encodeURIComponent(this.selectedCategory));
            }
            params.push('sort=' + this.selectedSort);
            url += params.join('&');
            window.location.href = url;
        }
    }
};
