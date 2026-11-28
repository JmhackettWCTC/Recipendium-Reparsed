// Recipe Index component - Quasar Material Design recipe cards grid with filtering and sorting
export default {
    template: `
        <div class="recipe-index">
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
                                @click="navigateTo(addRecipeUrl)"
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
                        @click="navigateTo(addRecipeUrl)"
                    />
                </q-card>
            </div>

            <div v-if="recipeCount > 0" class="row q-col-gutter-md">
                <div v-for="recipe in recipes" :key="recipe.id" class="col-12 col-md-4 col-lg-3">
                    <q-card class="recipe-card" :data-id="recipe.id">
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
                                @click="navigateTo('/Recipe/Delete/' + recipe.id)"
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
                    </q-card>
                </div>
            </div>
        </div>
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
            addRecipeUrl: '/Recipe/Create',
            relatedExpanded: {},
            relatedRows: {},
            relatedErrors: {},
            relatedLoading: {}
        };
    },
    computed: {
        recipes() {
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
