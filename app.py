import os
import threading
import tkinter as tk
import webbrowser
from tkinter import filedialog, messagebox, scrolledtext, ttk

import faiss  # ty: ignore[import-not-found]
import pandas as pd  # ty: ignore[import-not-found]
import torch  # ty: ignore[import-not-found]
from PIL import Image  # ty: ignore[import-not-found]
from sentence_transformers import SentenceTransformer  # ty: ignore[import-not-found]
from tqdm import tqdm  # ty: ignore[import-not-found]
from transformers import BlipForConditionalGeneration, BlipProcessor  # ty: ignore[import-not-found]

from recipevision import config


class RecipeRetriever:
    def __init__(
        self,
        model_name=config.CLIP_MODEL,
        device="cuda" if torch.cuda.is_available() else "cpu",
    ):
        print("Initializing the Recipe Retriever...")
        self.device = device

        # --- Load CLIP Model ---
        print(f"Loading CLIP model '{model_name}' onto {self.device}...")
        self.clip_model = SentenceTransformer(model_name, device=self.device)

        # --- Load Image Captioning Model ---
        print("Loading Image Captioning model...")
        caption_model_id = config.BLIP_MODEL
        self.caption_processor = BlipProcessor.from_pretrained(caption_model_id)
        self.caption_model = BlipForConditionalGeneration.from_pretrained(
            caption_model_id
        )
        self.caption_model = self.caption_model.to(self.device)
        print("Captioning model loaded.")

        # --- Load Data and Indexes ---
        self.df = (
            pd.read_csv(config.RECIPES)
            .dropna(subset=["image_name"])
            .reset_index(drop=True)
        )
        self.text_index = faiss.read_index(str(config.INDEX))

        if (
            self.device == "cuda"
            and hasattr(faiss, "get_num_gpus")
            and faiss.get_num_gpus() > 0
        ):
            print("Moving FAISS index to GPU...")
            try:
                res = faiss.StandardGpuResources()
                self.text_index = faiss.index_cpu_to_gpu(res, 0, self.text_index)
            except:
                print("GPU FAISS not available, using CPU")

        print("Retriever initialized successfully!")

    def _display_results(self, results_df):
        if results_df.empty:
            print("No results found.")
            return
        for _, row in results_df.iterrows():
            print(f"\n- Title: {row['title']}")
            print(f"  Yields: {row['yields']}")
            print(f"  URL: {row['url']}")

    def generate_caption(self, image_path):
        """Generates a text caption for a given image."""
        try:
            image = Image.open(image_path).convert("RGB")
        except FileNotFoundError:
            return "No image found"

        inputs = self.caption_processor(images=image, return_tensors="pt")
        pixel_values = inputs.pixel_values.to(self.device)

        generated_ids = self.caption_model.generate(
            pixel_values=pixel_values, max_length=config.CAPTION_LENGTH
        )
        generated_caption = self.caption_processor.batch_decode(
            generated_ids, skip_special_tokens=True
        )[0].strip()
        return generated_caption

    def search_with_generated_title(self, image_path, k=5, alpha=0.5):
        """
        Performs a hybrid search using the image and an AI-generated caption.

        Args:
            image_path (str): Path to the query image.
            k (int): The final number of results to return.
            alpha (float): The weight for the image embedding (0 to 1).
                           The text embedding weight will be (1 - alpha).
        """
        print(
            f"\n--- Performing Hybrid Search with Generated Title for '{os.path.basename(image_path)}' ---"
        )

        # --- Step 1: Generate the 'Title Inference' ---
        generated_title = self.generate_caption(image_path)
        print(f"Generated Title Inference: '{generated_title}'")

        # --- Step 2: Create a Hybrid Query Embedding ---
        try:
            query_image = Image.open(image_path)
        except FileNotFoundError:
            print(f"Error: Query image not found at {image_path}")
            return

        # Get the embedding for the image
        image_embedding = self.clip_model.encode(
            [query_image], convert_to_numpy=True, show_progress_bar=False
        )

        # Get the embedding for the generated text
        text_embedding = self.clip_model.encode(
            [generated_title], convert_to_numpy=True, show_progress_bar=False
        )

        # Combine the two embeddings using a weighted average
        hybrid_embedding = (alpha * image_embedding) + ((1 - alpha) * text_embedding)

        # --- Step 3: Search with the Hybrid Embedding ---
        # We search the TEXT index, as it contains the richest information
        distances, indices = self.text_index.search(hybrid_embedding, k)

        results_df = self.df.iloc[indices[0]].copy()

        # --- Step 4: Display Results ---
        self._display_results(results_df)
        return results_df

    def evaluate_retrieval_accuracy(self, k_values=[1, 3, 5, 10], eval_limit=100):
        print("\n--- Starting Accuracy Evaluation ---")
        hits_at_k, num_queries = {k: 0 for k in k_values}, min(eval_limit, len(self.df))
        max_k = max(k_values)
        for i in tqdm(range(num_queries), desc="Evaluating"):
            ground_truth_id, image_filename = i, self.df.iloc[i]["image_name"]
            image_path = os.path.join("images", image_filename)
            if not os.path.exists(image_path):
                continue
            query_embedding = self.clip_model.encode(
                [Image.open(image_path)], convert_to_numpy=True, show_progress_bar=False
            )
            _, retrieved_indices = self.text_index.search(query_embedding, max_k)
            retrieved_ids = retrieved_indices[0]
            for k in k_values:
                if ground_truth_id in retrieved_ids[:k]:
                    hits_at_k[k] += 1
        print("\n--- Retrieval Accuracy Results (Cross-Modal) ---")
        for k in k_values:
            print(f"Top-{k} Accuracy: {((hits_at_k[k] / num_queries) * 100):.2f}%")


class RecipeGUI:
    def __init__(self, retriever):
        self.retriever = retriever
        self.current_image_path = None
        self.search_results = None

        # Create main window
        self.root = tk.Tk()
        self.root.title("Recipe Retriever - AI-Powered Recipe Search")
        self.root.geometry("1200x800")
        self.root.configure(bg="#f0f0f0")

        # Configure style
        style = ttk.Style()
        style.theme_use("clam")

        self.setup_gui()

    def setup_gui(self):
        # Main frame
        main_frame = ttk.Frame(self.root)
        main_frame.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)

        # Title
        title_label = ttk.Label(
            main_frame, text="🍳 Recipe Retriever", font=("Arial", 24, "bold")
        )
        title_label.pack(pady=(0, 20))

        # Create notebook for tabs
        notebook = ttk.Notebook(main_frame)
        notebook.pack(fill=tk.BOTH, expand=True)

        # Tab 1: Image Search
        self.setup_image_search_tab(notebook)

        # Tab 2: Browse Recipes
        self.setup_browse_tab(notebook)

        # Tab 3: Recipe Details
        self.setup_details_tab(notebook)

    def setup_image_search_tab(self, notebook):
        search_frame = ttk.Frame(notebook)
        notebook.add(search_frame, text="🔍 Image Search")

        # Left panel for image upload
        left_panel = ttk.Frame(search_frame)
        left_panel.pack(side=tk.LEFT, fill=tk.BOTH, expand=True, padx=(0, 10))

        # Image upload section
        upload_frame = ttk.LabelFrame(left_panel, text="Upload Image", padding=10)
        upload_frame.pack(fill=tk.X, pady=(0, 10))

        self.image_label = ttk.Label(upload_frame, text="No image selected")
        self.image_label.pack(pady=10)

        upload_btn = ttk.Button(
            upload_frame, text="Browse Image", command=self.browse_image
        )
        upload_btn.pack(pady=5)

        # Search parameters
        params_frame = ttk.LabelFrame(left_panel, text="Search Parameters", padding=10)
        params_frame.pack(fill=tk.X, pady=(0, 10))

        ttk.Label(params_frame, text="Number of results:").pack(anchor=tk.W)
        self.k_var = tk.IntVar(value=5)
        k_spinbox = ttk.Spinbox(params_frame, from_=1, to=20, textvariable=self.k_var)
        k_spinbox.pack(fill=tk.X, pady=(0, 10))

        ttk.Label(params_frame, text="Image weight (0-1):").pack(anchor=tk.W)
        self.alpha_var = tk.DoubleVar(value=0.5)
        alpha_scale = ttk.Scale(
            params_frame, from_=0, to=1, variable=self.alpha_var, orient=tk.HORIZONTAL
        )
        alpha_scale.pack(fill=tk.X, pady=(0, 10))

        # Search button
        search_btn = ttk.Button(
            left_panel, text="🔍 Search Recipes", command=self.perform_search
        )
        search_btn.pack(pady=10)

        # Right panel for results
        right_panel = ttk.Frame(search_frame)
        right_panel.pack(side=tk.RIGHT, fill=tk.BOTH, expand=True)

        # Results section
        results_frame = ttk.LabelFrame(right_panel, text="Search Results", padding=10)
        results_frame.pack(fill=tk.BOTH, expand=True)

        # Create Treeview for results
        columns = ("Title", "Time", "Yields", "URL")
        self.results_tree = ttk.Treeview(
            results_frame, columns=columns, show="headings", height=15
        )

        # Configure columns
        self.results_tree.heading("Title", text="Recipe Title")
        self.results_tree.heading("Time", text="Time (min)")
        self.results_tree.heading("Yields", text="Servings")
        self.results_tree.heading("URL", text="URL")

        self.results_tree.column("Title", width=200)
        self.results_tree.column("Time", width=80)
        self.results_tree.column("Yields", width=80)
        self.results_tree.column("URL", width=200)

        # Scrollbar for results
        results_scrollbar = ttk.Scrollbar(
            results_frame, orient=tk.VERTICAL, command=self.results_tree.yview
        )
        self.results_tree.configure(yscrollcommand=results_scrollbar.set)

        self.results_tree.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)
        results_scrollbar.pack(side=tk.RIGHT, fill=tk.Y)

        # Bind double-click to view details
        self.results_tree.bind("<Double-1>", self.view_recipe_details)

    def setup_browse_tab(self, notebook):
        browse_frame = ttk.Frame(notebook)
        notebook.add(browse_frame, text="📚 Browse Recipes")

        # Search/filter section
        filter_frame = ttk.LabelFrame(browse_frame, text="Filter Recipes", padding=10)
        filter_frame.pack(fill=tk.X, pady=(0, 10))

        # Search by title
        ttk.Label(filter_frame, text="Search by title:").pack(anchor=tk.W)
        self.title_search_var = tk.StringVar()
        title_search_entry = ttk.Entry(filter_frame, textvariable=self.title_search_var)
        title_search_entry.pack(fill=tk.X, pady=(0, 10))
        title_search_entry.bind("<KeyRelease>", self.filter_recipes)

        # Time filter
        time_frame = ttk.Frame(filter_frame)
        time_frame.pack(fill=tk.X, pady=(0, 10))

        ttk.Label(time_frame, text="Max time (min):").pack(side=tk.LEFT)
        self.max_time_var = tk.IntVar(value=9999)
        time_spinbox = ttk.Spinbox(
            time_frame, from_=0, to=9999, textvariable=self.max_time_var
        )
        time_spinbox.pack(side=tk.LEFT, padx=(5, 0))
        time_spinbox.bind("<KeyRelease>", self.filter_recipes)

        # Browse recipes treeview
        browse_tree_frame = ttk.LabelFrame(browse_frame, text="All Recipes", padding=10)
        browse_tree_frame.pack(fill=tk.BOTH, expand=True)

        # Create Treeview for browsing
        browse_columns = ("Title", "Time", "Yields", "URL")
        self.browse_tree = ttk.Treeview(
            browse_tree_frame, columns=browse_columns, show="headings", height=20
        )

        # Configure columns
        self.browse_tree.heading("Title", text="Recipe Title")
        self.browse_tree.heading("Time", text="Time (min)")
        self.browse_tree.heading("Yields", text="Servings")
        self.browse_tree.heading("URL", text="URL")

        self.browse_tree.column("Title", width=250)
        self.browse_tree.column("Time", width=80)
        self.browse_tree.column("Yields", width=80)
        self.browse_tree.column("URL", width=200)

        # Scrollbar for browse
        browse_scrollbar = ttk.Scrollbar(
            browse_tree_frame, orient=tk.VERTICAL, command=self.browse_tree.yview
        )
        self.browse_tree.configure(yscrollcommand=browse_scrollbar.set)

        self.browse_tree.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)
        browse_scrollbar.pack(side=tk.RIGHT, fill=tk.Y)

        # Bind double-click to view details
        self.browse_tree.bind("<Double-1>", self.view_recipe_details)

        # Load all recipes
        self.load_all_recipes()

    def setup_details_tab(self, notebook):
        details_frame = ttk.Frame(notebook)
        notebook.add(details_frame, text="📖 Recipe Details")

        # Recipe details section
        details_label_frame = ttk.LabelFrame(
            details_frame, text="Recipe Information", padding=10
        )
        details_label_frame.pack(fill=tk.BOTH, expand=True)

        # Title
        self.detail_title_label = ttk.Label(
            details_label_frame,
            text="Select a recipe to view details",
            font=("Arial", 16, "bold"),
        )
        self.detail_title_label.pack(pady=(0, 10))

        # Info frame
        info_frame = ttk.Frame(details_label_frame)
        info_frame.pack(fill=tk.X, pady=(0, 10))

        # Left info
        left_info = ttk.Frame(info_frame)
        left_info.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)

        self.detail_time_label = ttk.Label(left_info, text="Time: ")
        self.detail_time_label.pack(anchor=tk.W)

        self.detail_yields_label = ttk.Label(left_info, text="Yields: ")
        self.detail_yields_label.pack(anchor=tk.W)

        self.detail_url_label = ttk.Label(left_info, text="URL: ", cursor="hand2")
        self.detail_url_label.pack(anchor=tk.W)
        self.detail_url_label.bind("<Button-1>", self.open_url)

        # Ingredients section
        ingredients_frame = ttk.LabelFrame(
            details_label_frame, text="Ingredients", padding=10
        )
        ingredients_frame.pack(fill=tk.BOTH, expand=True, pady=(10, 0))

        self.ingredients_text = scrolledtext.ScrolledText(
            ingredients_frame, height=8, wrap=tk.WORD
        )
        self.ingredients_text.pack(fill=tk.BOTH, expand=True)

        # Instructions section
        instructions_frame = ttk.LabelFrame(
            details_label_frame, text="Instructions", padding=10
        )
        instructions_frame.pack(fill=tk.BOTH, expand=True, pady=(10, 0))

        self.instructions_text = scrolledtext.ScrolledText(
            instructions_frame, height=12, wrap=tk.WORD
        )
        self.instructions_text.pack(fill=tk.BOTH, expand=True)

    def browse_image(self):
        file_path = filedialog.askopenfilename(
            title="Select an image",
            filetypes=[("Image files", "*.jpg *.jpeg *.png *.bmp *.gif")],
        )
        if file_path:
            self.current_image_path = file_path
            self.image_label.config(text=f"Selected: {os.path.basename(file_path)}")

    def perform_search(self):
        if not self.current_image_path:
            messagebox.showwarning("Warning", "Please select an image first!")
            return

        # Clear previous results
        for item in self.results_tree.get_children():
            self.results_tree.delete(item)

        # Perform search in a separate thread
        def search_thread():
            try:
                results = self.retriever.search_with_generated_title(
                    self.current_image_path,
                    k=self.k_var.get(),
                    alpha=self.alpha_var.get(),
                )

                # Update GUI in main thread
                self.root.after(0, lambda: self.display_search_results(results))

            except Exception:
                self.root.after(
                    0, lambda: messagebox.showerror("Error", f"Search failed: {e!s}")
                )

        threading.Thread(target=search_thread, daemon=True).start()

    def display_search_results(self, results_df):
        self.search_results = results_df

        for _, row in results_df.iterrows():
            self.results_tree.insert(
                "",
                "end",
                values=(
                    row["title"],
                    f"{row['total_time']:.0f}",
                    row["yields"],
                    row["url"],
                ),
            )

    def load_all_recipes(self):
        # Clear existing items
        for item in self.browse_tree.get_children():
            self.browse_tree.delete(item)

        # Add all recipes
        for _, row in self.retriever.df.iterrows():
            self.browse_tree.insert(
                "",
                "end",
                values=(
                    row["title"],
                    f"{row['total_time']:.0f}",
                    row["yields"],
                    row["url"],
                ),
            )

    def filter_recipes(self, event=None):
        # Clear existing items
        for item in self.browse_tree.get_children():
            self.browse_tree.delete(item)

        # Get filter criteria
        title_search = self.title_search_var.get().lower()
        max_time = self.max_time_var.get()

        # Filter recipes
        filtered_df = self.retriever.df[
            (
                self.retriever.df["title"]
                .str.lower()
                .str.contains(title_search, na=False)
            )
            & (self.retriever.df["total_time"] <= max_time)
        ]

        # Add filtered recipes
        for _, row in filtered_df.iterrows():
            self.browse_tree.insert(
                "",
                "end",
                values=(
                    row["title"],
                    f"{row['total_time']:.0f}",
                    row["yields"],
                    row["url"],
                ),
            )

    def view_recipe_details(self, event):
        # Get selected item
        selection = event.widget.selection()
        if not selection:
            return

        # Get recipe data
        item = selection[0]
        values = event.widget.item(item, "values")
        title = values[0]

        # Find recipe in dataframe
        recipe_row = self.retriever.df[self.retriever.df["title"] == title].iloc[0]

        # Update details tab
        self.detail_title_label.config(text=recipe_row["title"])
        self.detail_time_label.config(
            text=f"Time: {recipe_row['total_time']:.0f} minutes"
        )
        self.detail_yields_label.config(text=f"Yields: {recipe_row['yields']}")
        self.detail_url_label.config(text=f"URL: {recipe_row['url']}")

        # Clear and populate ingredients
        self.ingredients_text.delete(1.0, tk.END)
        self.ingredients_text.insert(1.0, recipe_row["ingredients"])

        # Clear and populate instructions
        self.instructions_text.delete(1.0, tk.END)
        self.instructions_text.insert(1.0, recipe_row["instructions"])

        # Switch to details tab
        notebook = self.root.winfo_children()[0].winfo_children()[1]  # Get notebook
        notebook.select(2)  # Switch to details tab

    def open_url(self, event):
        url = self.detail_url_label.cget("text").replace("URL: ", "")
        try:
            webbrowser.open(url)
        except:
            messagebox.showerror("Error", "Could not open URL")

    def run(self):
        self.root.mainloop()


if __name__ == "__main__":
    retriever = RecipeRetriever()

    # Create and run GUI
    gui = RecipeGUI(retriever)
    gui.run()
