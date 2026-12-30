"use client";

import { addSlider } from "@/app/admin/slider/action";
import { useActionState } from "react";

export default function SliderForm() {
  const [state, formAction, pending] = useActionState(addSlider, {});
  return (
    <form action={formAction} className="px-5">
      {/* <label>Image:</label>
      <input type="file" name="image" required /> */}
      <div className="mb-3">
        <label
          htmlFor="image"
          className="bg-amber-600 text-white ox-2 rounded-md p-2"
        >
          upload:{" "}
        </label>
        <input type="file" id="image" name="image" className="hidden" />
        {/* multiple attribute - we can select multiple files */}
      </div>

      <div className="mb-3">
        <label>Title: </label>
        <input type="text" name="title" placeholder="Title" required />
      </div>

      <div className="mb-3">
        <label>Description: </label>
        <input
          type="text"
          name="description"
          placeholder="Description"
          required
        />
      </div>
      <div className="mb-3">
        <label>CTA: </label>
        <input type="text" name="cta" placeholder="CTA" required />
      </div>
      <div className="mb-3">
        <label>Order: </label>
        <input type="number" name="order" placeholder="Order" required />
      </div>

      <div className="mb-3 p">
        <label>End Date </label>
        <input type="date" name="endDate" />
      </div>
      <div className="mb-3">
        <label>Active</label>
        <select defaultValue="true" name="isActive">
          <option value="true">Active</option>
          <option value="false">Inative</option>
        </select>
      </div>

      {state?.error && <p className="text-sm text-red-500">{state.error}</p>}
      <button type="submit" disabled={pending}>
        {pending ? "Loading..." : "Slider Added"}
      </button>
    </form>
  );
}
