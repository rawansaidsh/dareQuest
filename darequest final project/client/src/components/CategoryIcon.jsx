import React from "react"
import { LuCamera, LuFootprints, LuMountain } from "react-icons/lu"

// Each quest category has its own icon
export default function CategoryIcon({ category, size }) {
    return (
        <>
            {
                (category == "Creative") ?
                    <LuCamera size={size} />
                    :
                    (category == "Fitness") ?
                        <LuFootprints size={size} />
                        :
                        <LuMountain size={size} />
            }
        </>
    )
}
